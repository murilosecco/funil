import { useState } from "react";
import { T } from "../data/theme";
import { fmt, hexToRgb } from "../utils/format";

export function FlipCard({ service, selected, onToggle }) {
  const [flipped, setFlipped] = useState(false);
  const color = service.color;

  return (
    <article className="flip-card" onClick={() => setFlipped((current) => !current)}>
      <div className="flip-inner" style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}>
        <div
          className="flip-face"
          style={{
            background: selected ? `rgba(${hexToRgb(color)},0.1)` : T.surface,
            borderColor: selected ? color : T.border,
            boxShadow: selected ? `0 0 0 1px ${color}40, 0 4px 24px ${color}18` : "none",
          }}
        >
          <div>
            <div className="mb-3 flex items-start justify-between">
              <span className="rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.12em]" style={{ background: `rgba(${hexToRgb(color)},0.15)`, color }}>
                {service.tag}
              </span>
              <SelectMark selected={selected} color={color} onToggle={onToggle} />
            </div>
            <h2 className="mb-1 text-[17px] font-bold leading-tight tracking-[-.02em] text-respire-text">{service.name}</h2>
            <p className="text-xs leading-relaxed text-respire-muted">{service.tagline}</p>
          </div>

          <div>
            <div className="mb-0.5 text-[22px] font-extrabold tracking-[-.04em] text-respire-text">{fmt(service.min)}</div>
            <div className="mb-3 text-[11px] text-respire-muted">
              até {fmt(service.max)} · {service.eta}
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-0.5 w-[18px] rounded-sm opacity-70" style={{ background: color }} />
              <span className="text-[10px] font-medium text-respire-muted">toque para ver os itens</span>
            </div>
          </div>
        </div>

        <div
          className="flip-face flip-back"
          style={{
            background: selected ? `rgba(${hexToRgb(color)},0.1)` : T.surface2,
            borderColor: selected ? color : T.border,
          }}
        >
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="text-[13px] font-bold text-respire-text">{service.name}</div>
              <SelectMark selected={selected} color={color} onToggle={onToggle} />
            </div>
            <div className="grid gap-1.5">
              {service.items.slice(0, 6).map((item) => {
                const highlighted = item.startsWith("* ");
                return (
                  <div key={item} className="flex items-start gap-2">
                    <div className="mt-[5px] h-1 w-1 shrink-0 rounded-full opacity-80" style={{ background: color }} />
                    <span className="text-[11px] leading-snug" style={{ color: highlighted ? color : T.muted, fontWeight: highlighted ? 600 : 400 }}>
                      {item.replace("* ", "")}
                    </span>
                  </div>
                );
              })}
              {service.items.length > 6 && <div className="pl-3 text-[10px] text-respire-muted">+{service.items.length - 6} itens</div>}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-0.5 w-[18px] rounded-sm opacity-70" style={{ background: color }} />
            <span className="text-[10px] font-medium text-respire-muted">toque para voltar</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function SelectMark({ selected, color, onToggle }) {
  return (
    <button
      type="button"
      aria-label={selected ? "Remover serviço" : "Adicionar serviço"}
      className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold transition"
      style={{
        border: `1.5px solid ${selected ? color : T.border}`,
        background: selected ? color : "transparent",
        color: T.bg,
      }}
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
    >
      {selected ? "✓" : ""}
    </button>
  );
}
