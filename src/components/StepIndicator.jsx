import { CATALOG } from "../data/catalog";
import { T } from "../data/theme";
import { Logo } from "./Logo";

export function StepIndicator({ step }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-respire-surface">
      <div className="mx-auto flex max-w-[900px] items-center justify-between gap-2.5 px-4 py-2.5">
        <div className="flex shrink-0 items-center gap-2.5">
          <Logo size={46} />
          <div>
            <div className="text-[15px] font-bold tracking-[-.02em] text-respire-text">Respire Design</div>
            <div className="text-[9px] font-bold uppercase tracking-[.1em] text-respire-muted">Proposta Comercial</div>
          </div>
        </div>

        <div className="step-nav">
          {["Briefing", "Serviços", "Proposta"].map((label, index) => (
            <div key={label} className="step-nav-item">
              {index > 0 && <div className="step-divider" style={{ background: step >= index ? T.accent : T.border }} />}
              <div className="flex items-center gap-1">
                <div
                  className="step-dot"
                  style={{
                    borderColor: step >= index ? T.accent : T.border,
                    background: step > index ? T.accent : step === index ? T.accentDim : "transparent",
                    color: step > index ? T.bg : step === index ? T.accent : T.muted,
                  }}
                >
                  {step > index ? "✓" : index + 1}
                </div>
                <span className="hidden text-[11px] font-medium text-respire-text sm:inline" style={{ color: step >= index ? T.text : T.muted }}>
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden shrink-0 rounded-full border border-white/10 bg-respire-surface2 px-3 py-1 sm:block">
          <span className="text-[11px] font-semibold text-respire-muted">{CATALOG.length} serviços</span>
        </div>
      </div>
      <div className="h-0.5 bg-respire-surface2">
        <div className="h-full bg-respire-accent transition-[width] duration-500" style={{ width: `${(step / 2) * 100}%`, boxShadow: `0 0 8px ${T.accentGlow}` }} />
      </div>
    </header>
  );
}
