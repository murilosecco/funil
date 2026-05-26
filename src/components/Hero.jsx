export function Hero({ label, title, sub }) {
  return (
    <section className="hero-panel">
      <div className="hero-glow hero-glow-top" />
      <div className="hero-glow hero-glow-bottom" />
      <div className="relative mb-3 text-[10px] font-bold tracking-[.14em] text-respire-accent">{label}</div>
      <h1 className="relative mb-2.5 whitespace-pre-line text-[clamp(26px,5vw,40px)] font-bold leading-[1.1] text-respire-text">{title}</h1>
      <p className="relative text-sm leading-relaxed text-respire-muted">{sub}</p>
    </section>
  );
}
