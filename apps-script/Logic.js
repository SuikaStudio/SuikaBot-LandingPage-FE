// Pure logic, no Google APIs. Apps Script merges all files into one global scope,
// so there is no import/export here.

var FALLBACK_NAME = 'Suikahabat';
var LABEL_GROUP = 'Pengguna grup';
var LABEL_PRIVATE = 'Chat pribadi';

function isDate(v) {
  // instanceof fails across realms (Apps Script runtime, vm contexts in tests)
  return Object.prototype.toString.call(v) === '[object Date]';
}

function cellText(v) {
  if (v === null || v === undefined) return '';
  if (isDate(v)) return isNaN(v.getTime()) ? '' : v.toISOString();
  return String(v).trim();
}

function rowsToObjects(values) {
  if (!values || values.length === 0) return [];
  var headers = values[0].map(function (h) { return cellText(h); });
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var obj = {};
    var any = false;
    for (var c = 0; c < headers.length; c++) {
      if (!headers[c]) continue;
      var cell = row[c] === undefined ? '' : row[c];
      obj[headers[c]] = cell;
      if (cellText(cell) !== '') any = true;
    }
    if (any) out.push(obj);
  }
  return out;
}

function toIso(v) {
  if (isDate(v)) return isNaN(v.getTime()) ? null : v.toISOString();
  var s = cellText(v);
  var zoned = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;
  var zoneless = /^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2}(\.\d+)?)$/;
  var t;
  if (zoned.test(s)) {
    t = Date.parse(s.replace(' ', 'T'));
  } else {
    var m = zoneless.exec(s);
    if (!m) return null;
    t = Date.parse(m[1] + 'T' + m[2] + '+07:00');
  }
  return isNaN(t) ? null : new Date(t).toISOString();
}

function shortHash(s) {
  var h = 0x811c9dc5;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return ('00000000' + h.toString(16)).slice(-8);
}

function shortenName(raw) {
  var name = cellText(raw);
  if (!/[\p{L}\p{N}]/u.test(name)) return FALLBACK_NAME;
  var parts = name.split(/\s+/);
  if (parts.length < 2) return name;
  var initial = /[\p{L}\p{N}]/u.exec(parts[1]);
  return initial ? parts[0] + ' ' + initial[0] + '.' : parts[0];
}

function isShown(row) {
  return cellText(row['Status']).toLowerCase() === 'tampil';
}

function labelFromChatId(chatId) {
  if (/@g\.us$/.test(chatId)) return LABEL_GROUP;
  if (/@c\.us$/.test(chatId)) return LABEL_PRIVATE;
  return null;
}

function parseExtraInfo(extraInfo) {
  var info;
  try { info = JSON.parse(cellText(extraInfo)); } catch (e) { return {}; }
  return info && typeof info === 'object' ? info : {};
}

// The bot writes "-" or "None" into empty cells.
function realText(v) {
  var s = cellText(v);
  return /^(-|none|null)?$/i.test(s) ? '' : s;
}

// Group names often use decorative Unicode that reads as noise on the site.
// Allow Latin letters, digits, common punctuation and emoji; anything else falls back.
function isReadableGroupName(name) {
  var s = String(name || '').trim();
  if ((s.match(/[A-Za-z0-9\u00C0-\u024F]/g) || []).length < 2) return false;
  var plain = /[A-Za-z0-9\u00C0-\u024F\s'’"#&()\[\].,!?:\/+\-_@*~|]/u;
  var emoji = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200D\uFE0F\u20E3]/u;
  return Array.from(s).every(function (ch) { return plain.test(ch) || emoji.test(ch); });
}

function cleanGroupName(v) {
  var s = realText(v).normalize('NFKC');
  return isReadableGroupName(s) ? s : '';
}

function groupLabel(name) {
  return /^(grup|group)\b/i.test(name) ? name : 'Grup ' + name;
}

// NamaGrup lets the owner fill in or rename a group; otherwise use what the bot recorded.
function labelFor(row, chatId) {
  var info = parseExtraInfo(row['ExtraInfo']);
  var group = cleanGroupName(row['NamaGrup']) || cleanGroupName(info.groupName);
  if (group) return groupLabel(group);
  return labelFromChatId(chatId || (typeof info.chatId === 'string' ? info.chatId : ''));
}

function displayName(row) {
  var custom = cellText(row['NamaTampil']);
  return custom !== '' ? custom : shortenName(row['Name']);
}

function buildTestimonials(v1Values, v2Values, limit) {
  var max = limit === undefined ? 30 : limit;
  var items = [];

  rowsToObjects(v1Values).forEach(function (row) {
    var message = cellText(row['Message']);
    if (!isShown(row) || message === '') return;
    var time = cellText(row['Time']);
    var source = cellText(row['MsgSource']);
    items.push({
      id: 'v1_' + shortHash(time + '|' + source + '|' + message),
      name: displayName(row),
      label: labelFor(row, source),
      message: message,
      created_at: toIso(row['Time']) || ''
    });
  });

  rowsToObjects(v2Values).forEach(function (row) {
    var message = cellText(row['Message']);
    if (!isShown(row) || message === '') return;
    // A blank ID would be dropped by the site parser, so derive a stable one.
    var rowId = cellText(row['ID']) || 'v2_' + shortHash(cellText(row['Time']) + '|' + message);
    items.push({
      id: rowId,
      name: displayName(row),
      label: labelFor(row, ''),
      message: message,
      created_at: toIso(row['Time']) || ''
    });
  });

  items.sort(function (a, b) {
    if (a.created_at === b.created_at) return 0;
    if (a.created_at === '') return 1;
    if (b.created_at === '') return -1;
    return a.created_at < b.created_at ? 1 : -1;
  });
  return items.slice(0, max);
}

function normalizePhone(v) {
  var digits = cellText(v).replace(/\D/g, '');
  if (digits.charAt(0) === '0') return '62' + digits.slice(1);
  // Sheets drops the leading 0 of a numeric cell
  if (digits.charAt(0) === '8') return '62' + digits;
  return digits;
}

function parseAmount(v) {
  if (typeof v === 'number') return isFinite(v) && v > 0 ? v : null;
  var s = cellText(v);
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  var n = Number(s);
  return n > 0 ? n : null;
}

function isChecked(v) {
  return v === true || cellText(v).toLowerCase() === 'true';
}

function isAnonymous(name) {
  return name.toLowerCase() === 'anonim';
}

function buildTraktir(values, nowIso, limit) {
  var max = limit === undefined ? 10 : limit;
  var groups = {};

  rowsToObjects(values).forEach(function (row) {
    if (cellText(row['Status']).toLowerCase() !== 'settlement') return;
    if (isChecked(row['Sembunyikan'])) return;
    var phone = normalizePhone(row['Phone']);
    var amount = parseAmount(row['Amount']);
    if (phone === '' || amount === null) return;
    var at = toIso(row['createdAt']) || '';
    var g = groups[phone] || (groups[phone] = { total: 0, count: 0, last: '', custom: '', customAt: null, real: '', realAt: null });
    g.total += amount;
    g.count += 1;
    if (at > g.last) g.last = at;

    var custom = cellText(row['NamaTampil']);
    if (custom !== '' && (g.customAt === null || at >= g.customAt)) { g.custom = custom; g.customAt = at; }
    var nama = cellText(row['Nama']);
    if (nama !== '' && !isAnonymous(nama) && (g.realAt === null || at >= g.realAt)) { g.real = nama; g.realAt = at; }
  });

  var list = Object.keys(groups).map(function (phone) {
    var g = groups[phone];
    return { name: g.custom || g.real || 'Anonim', total_amount: g.total, count: g.count, last: g.last };
  });
  list.sort(function (a, b) {
    if (a.total_amount !== b.total_amount) return b.total_amount - a.total_amount;
    return a.last < b.last ? -1 : a.last > b.last ? 1 : 0;
  });

  return {
    updated_at: nowIso,
    items: list.slice(0, max).map(function (g, i) {
      return { rank: i + 1, name: g.name, total_amount: g.total_amount, count: g.count };
    })
  };
}

function buildPayload(v1, v2, traktir, nowIso) {
  return {
    published_at: nowIso,
    testimonials: buildTestimonials(v1, v2),
    traktir: buildTraktir(traktir, nowIso)
  };
}

// Returns the offending strings so the publish dialog can show them.
function findPersonalData(payload) {
  // Fail closed: strip separators first so any spacing or punctuation style is caught.
  var phone = /(\+?62|0)?8\d{8,12}/;
  var waId = /@(c|g)\.us/;
  var found = [];
  function check(s) {
    if (typeof s === 'string' && (phone.test(s.replace(/[\s.\-()\/_]/g, '')) || waId.test(s))) found.push(s);
  }
  payload.testimonials.forEach(function (t) { check(t.id); check(t.name); check(t.label); check(t.message); });
  payload.traktir.items.forEach(function (t) { check(t.name); });
  return found;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
