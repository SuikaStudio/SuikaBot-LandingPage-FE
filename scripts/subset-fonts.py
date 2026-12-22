"""Rebuild the trimmed Geist fonts in src/app/fonts from the geist npm package.

The stock variable fonts carry Cyrillic, Greek and weights 100 to 900; the site only shows Latin text in weights
400 to 700, so the trimmed files are well under half the size. Run again after upgrading geist, or after adding
copy in a script outside these ranges:

    pip install fonttools brotli
    python scripts/subset-fonts.py
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "node_modules" / "geist" / "dist" / "fonts"
OUT = ROOT / "src" / "app" / "fonts"

# Latin with Latin-1 and Extended-A (names in testimonials and the leaderboard), punctuation, currency, letterlike
# symbols, arrows, minus, box drawing and shapes (bot menus in the chat demos).
RANGES = [
    (0x20, 0x7E),
    (0xA0, 0x17F),
    (0x2000, 0x206F),
    (0x20A0, 0x20CF),
    (0x2100, 0x214F),
    (0x2190, 0x21FF),
    (0x2212, 0x2212),
    (0x2500, 0x257F),
    (0x25A0, 0x25FF),
]
WEIGHTS = (400, 700)

FONTS = [
    ("geist-sans/Geist-Variable.ttf", "Geist-Latin.woff2"),
    ("geist-mono/GeistMono-Variable.ttf", "GeistMono-Latin.woff2"),
]


def trim(src: Path, out: Path) -> None:
    font = TTFont(src)
    cmap = font.getBestCmap()
    unicodes = [u for start, end in RANGES for u in range(start, end + 1) if u in cmap]

    options = subset.Options()
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=unicodes)
    subsetter.subset(font)

    # Narrow the weight axis after subsetting; doing it first trips over glyph variations the subsetter drops.
    font = instancer.instantiateVariableFont(font, {"wght": WEIGHTS})
    font.flavor = "woff2"
    font.save(out)
    print(f"{out.name}: {src.with_suffix('.woff2').stat().st_size} -> {out.stat().st_size} bytes")


if __name__ == "__main__":
    for src, out in FONTS:
        trim(SRC / src, OUT / out)
