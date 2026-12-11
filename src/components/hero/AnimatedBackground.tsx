export function AnimatedBackground({ paused }: { paused: boolean }) {
  return (
    <div
      data-testid="aura"
      data-paused={paused}
      aria-hidden="true"
      className="aura pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="aura-fade">
        <span className="aura-blob aura-r1" />
        <span className="aura-blob aura-r2" />
        <span className="aura-blob aura-r3" />
      </div>
      <div className="aura-grain" />
    </div>
  )
}
