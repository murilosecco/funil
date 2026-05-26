import { useMemo, useRef, useState } from "react";
import { BRANDING_PACKAGE_IDS, CATALOG } from "../data/catalog";
import { QUESTIONS } from "../data/questions";
import { generatePDF } from "../services/pdf";
import { submitLead } from "../services/notionLead";
import { buildFallbackProposal, createProposal } from "../services/proposal";
import { fmt, hexToRgb, paymentTerms } from "../utils/format";
import { FlipCard } from "./FlipCard";
import { Hero } from "./Hero";
import { StepIndicator } from "./StepIndicator";

export function ProposalBuilder() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selected, setSelected] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("Todos");
  const [proposal, setProposal] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [leadStatus, setLeadStatus] = useState({ state: "idle", message: "" });
  const scrollRef = useRef(null);

  const categories = useMemo(() => ["Todos", ...new Set(CATALOG.map((service) => service.cat))], []);
  const visibleServices = categoryFilter === "Todos" ? CATALOG : CATALOG.filter((service) => service.cat === categoryFilter);
  const selectedServices = CATALOG.filter((service) => selected.includes(service.id));
  const requiredFilled = QUESTIONS.filter((question) => question.required).every((question) => String(answers[question.id] || "").trim());

  const total = useMemo(() => {
    let mn = 0;
    let mx = 0;
    selectedServices.forEach((service) => {
      mn += service.min;
      mx += service.max;
    });

    const hasBrandingPackage = selectedServices.some((service) => BRANDING_PACKAGE_IDS.includes(service.id));
    const extras = selectedServices.filter((service) => !BRANDING_PACKAGE_IDS.includes(service.id));
    if (hasBrandingPackage && extras.length >= 2) {
      const discount = extras.reduce(
        (acc, service) => ({
          mn: acc.mn + service.min,
          mx: acc.mx + service.max,
        }),
        { mn: 0, mx: 0 },
      );
      mn -= discount.mn * 0.08;
      mx -= discount.mx * 0.08;
    }

    return { mn: Math.round(mn), mx: Math.round(mx) };
  }, [selectedServices]);

  const updateAnswer = (id, value) => setAnswers((current) => ({ ...current, [id]: value }));
  const toggleMulti = (id, option) => {
    const current = answers[id] || [];
    updateAnswer(id, current.includes(option) ? current.filter((item) => item !== option) : [...current, option]);
  };
  const toggleService = (id) => setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  const scrollTop = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  const generate = async () => {
    setLoading(true);
    setStep(2);
    setLeadStatus({ state: "sending", message: "Salvando lead no Notion..." });
    scrollTop();

    const [leadResult, proposalResult] = await Promise.allSettled([
      submitLead({ answers, selectedServices, total }),
      createProposal({ answers, selectedServices, total }),
    ]);

    if (leadResult.status === "fulfilled") {
      setLeadStatus({
        state: "success",
        message: "Lead salvo no Notion com status Novo Lead.",
        url: leadResult.value.url,
      });
    } else {
      setLeadStatus({
        state: "error",
        message: leadResult.reason?.message || "Não foi possível salvar o lead no Notion.",
      });
    }

    setProposal(proposalResult.status === "fulfilled" ? proposalResult.value : buildFallbackProposal(answers, selectedServices));
    setLoading(false);
  };

  const copyProposal = async () => {
    await navigator.clipboard.writeText(proposal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="app-scroll" ref={scrollRef}>
      <StepIndicator step={step} />

      <main className="mx-auto max-w-[900px] px-3.5 pb-24 pt-5 sm:px-4">
        {step === 0 && (
          <div className="fade-in">
            <Hero label="ETAPA 01" title={"Briefing\nestratégico."} sub="Quanto mais contexto, mais precisa e sofisticada será a proposta gerada." />
            <BriefingForm answers={answers} updateAnswer={updateAnswer} toggleMulti={toggleMulti} />
            <div className="mt-4 flex justify-end">
              <button className="button-primary" disabled={!requiredFilled} onClick={() => { setStep(1); scrollTop(); }}>
                Selecionar serviços →
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="fade-in">
            <Hero label="ETAPA 02" title={"Monte o\nescopo."} sub="Toque no card para ver os itens. Marque ✓ para adicionar ao projeto." />
            <CategoryFilter categories={categories} active={categoryFilter} onChange={setCategoryFilter} />
            <div className="mb-5 grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3.5">
              {visibleServices.map((service) => (
                <FlipCard key={service.id} service={service} selected={selected.includes(service.id)} onToggle={() => toggleService(service.id)} />
              ))}
            </div>
            {selected.length > 0 && <TotalBar selected={selected} selectedServices={selectedServices} total={total} />}
            <div className="flex justify-between gap-2.5">
              <button className="button-ghost" onClick={() => { setStep(0); scrollTop(); }}>← Voltar</button>
              <button className="button-primary" disabled={selected.length === 0} onClick={generate}>Gerar proposta →</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="fade-in">
            <Hero label="ETAPA 03" title={loading ? "Gerando\nproposta..." : "Pronta\npara usar."} sub={loading ? "Estruturando sua proposta personalizada..." : "Copie o texto ou baixe o PDF formatado."} />
            <LeadStatus status={leadStatus} />
            <ProposalPreview loading={loading} proposal={proposal} />
            {!loading && selectedServices.length > 0 && <ProposalSummary selectedServices={selectedServices} total={total} />}
            <div className="flex flex-wrap justify-between gap-2.5">
              <button className="button-ghost" onClick={() => { setStep(1); setProposal(""); scrollTop(); }}>← Ajustar escopo</button>
              <div className="flex flex-wrap gap-2">
                <button className="button-ghost text-[13px]" onClick={() => { setStep(0); setAnswers({}); setSelected([]); setProposal(""); setLeadStatus({ state: "idle", message: "" }); scrollTop(); }}>
                  Nova proposta
                </button>
                {!loading && proposal && (
                  <>
                    <button className="button-ghost" onClick={copyProposal}>{copied ? "✓ Copiado!" : "Copiar texto"}</button>
                    <button className="button-primary" onClick={() => generatePDF(proposal, answers, selectedServices, total)}>↓ Baixar PDF</button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function BriefingForm({ answers, updateAnswer, toggleMulti }) {
  return (
    <section className="rounded-3xl border border-white/10 bg-respire-surface px-[18px] py-[22px] sm:px-5" style={{ display: "grid", gap: 18 }}>
      {QUESTIONS.map((question) => (
        <div key={question.id}>
          <label className="form-label">{question.label}</label>
          {question.type === "text" && (
            <input className="input" type={question.inputType || "text"} placeholder={question.ph} value={answers[question.id] || ""} onChange={(event) => updateAnswer(question.id, event.target.value)} />
          )}
          {question.type === "textarea" && (
            <textarea className="input min-h-[120px] resize-y leading-relaxed" placeholder={question.ph} value={answers[question.id] || ""} onChange={(event) => updateAnswer(question.id, event.target.value)} />
          )}
          {question.type === "sel" && (
            <div className="relative">
              <select className="input" value={answers[question.id] || ""} onChange={(event) => updateAnswer(question.id, event.target.value)}>
                <option value="">Selecione...</option>
                {question.opts.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-respire-muted">⌄</span>
            </div>
          )}
          {question.type === "multi" && (
            <div className="flex flex-wrap gap-2">
              {question.opts.map((option) => {
                const active = (answers[question.id] || []).includes(option);
                return (
                  <button key={option} type="button" className={`chip ${active ? "chip-active" : ""}`} onClick={() => toggleMulti(question.id, option)}>
                    <span className="text-[9px]">{active ? "●" : "○"}</span>{option}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

function LeadStatus({ status }) {
  if (status.state === "idle") return null;

  const isSuccess = status.state === "success";
  const isError = status.state === "error";

  return (
    <section className={`status-alert mb-5 ${isSuccess ? "status-success" : ""} ${isError ? "status-error" : ""}`}>
      <div>
        <div className="text-[10px] font-bold uppercase tracking-[.1em]">{isError ? "Notion" : "Pipeline de Leads"}</div>
        <div className="mt-1 text-sm font-semibold">{status.message}</div>
      </div>
      {status.url && (
        <a className="status-link" href={status.url} target="_blank" rel="noreferrer">
          Abrir lead
        </a>
      )}
    </section>
  );
}

function CategoryFilter({ categories, active, onChange }) {
  return (
    <div className="scroll-strip mb-[18px]">
      {categories.map((category) => {
        const categoryColor = CATALOG.find((service) => service.cat === category)?.color;
        return (
          <button
            key={category}
            type="button"
            className={`category-pill ${active === category ? "category-pill-active" : ""}`}
            style={active !== category && categoryColor ? { borderColor: `${categoryColor}44`, color: categoryColor } : {}}
            onClick={() => onChange(category)}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}

function TotalBar({ selected, selectedServices, total }) {
  return (
    <section className="total-panel mb-[18px]">
      <div>
        <div className="mb-1 text-[10px] font-bold uppercase tracking-[.1em] text-respire-muted">
          {selected.length} {selected.length === 1 ? "item" : "itens"} selecionados{selected.length >= 3 ? " · desconto 8%" : ""}
        </div>
        <div className="text-[26px] font-extrabold tracking-[-.04em] text-respire-accent">
          {fmt(total.mn)}<span className="text-sm font-normal text-respire-muted"> - {fmt(total.mx)}</span>
        </div>
        <div className="mt-0.5 text-[11px] text-respire-muted">{paymentTerms(total.mn)}</div>
      </div>
      <div className="shrink-0 text-right">
        {selectedServices.slice(0, 4).map((service) => <div key={service.id} className="mb-0.5 text-[11px] text-respire-muted">- {service.name}</div>)}
        {selectedServices.length > 4 && <div className="text-[10px] text-respire-muted">+{selectedServices.length - 4} mais</div>}
      </div>
    </section>
  );
}

function ProposalPreview({ loading, proposal }) {
  return (
    <section className="mb-5 min-h-[280px] rounded-3xl border border-white/10 bg-respire-surface px-[22px] py-7 sm:px-6">
      {loading ? (
        <div className="grid gap-3">
          <div className="mb-1 text-[11px] font-semibold text-respire-muted">Gerando proposta...</div>
          {[58, 38, 72, 24, 50, 32, 64, 20, 52].map((width) => <div key={width} className="skeleton h-2.5" style={{ width: `${width}%` }} />)}
        </div>
      ) : (
        <div className="whitespace-pre-wrap text-sm leading-[1.9] text-respire-text">{proposal}</div>
      )}
    </section>
  );
}

function ProposalSummary({ selectedServices, total }) {
  return (
    <section className="total-panel mb-5 block">
      <div className="mb-2 text-[10px] font-bold uppercase tracking-[.1em] text-respire-muted">Investimento total</div>
      <div className="mb-1 text-[28px] font-extrabold tracking-[-.04em] text-respire-accent">
        {fmt(total.mn)}<span className="text-[15px] font-normal text-respire-muted"> - {fmt(total.mx)}</span>
      </div>
      <div className="text-xs text-respire-muted">{paymentTerms(total.mn)} · Validade: 15 dias</div>
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {selectedServices.map((service) => (
          <span key={service.id} className="rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.08em]" style={{ background: `rgba(${hexToRgb(service.color)},0.12)`, color: service.color }}>
            {service.name}
          </span>
        ))}
      </div>
    </section>
  );
}
