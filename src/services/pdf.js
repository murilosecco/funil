import { fmt, paymentTerms } from "../utils/format";

export function generatePDF(proposal, answers, selectedServices, total) {
  const date = new Date().toLocaleDateString("pt-BR");
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"/>
<title>Proposta Respire Design</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;}
  body{font-family:'Inter',sans-serif;background:#0a0a0a;color:#f0f0ea;font-size:14px;line-height:1.7;}
  .page{max-width:720px;margin:0 auto;padding:60px 48px;}
  .header{display:flex;justify-content:space-between;align-items:center;padding-bottom:32px;border-bottom:1px solid rgba(255,255,255,0.08);margin-bottom:48px;}
  .logo-text{font-size:18px;font-weight:700;letter-spacing:-.02em;color:#f0f0ea;}
  .logo-sub{font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#666662;}
  .meta{font-size:11px;color:#666662;text-align:right;line-height:1.6;}
  .section{margin-bottom:40px;}
  .section-label{font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#444440;margin-bottom:14px;}
  .svc-row{display:flex;justify-content:space-between;align-items:flex-start;padding:16px 0;border-bottom:1px solid rgba(255,255,255,0.06);gap:20px;}
  .svc-name{font-weight:600;font-size:15px;margin-bottom:2px;color:#f0f0ea;}
  .svc-eta{font-size:11px;color:#666662;}
  .svc-price{text-align:right;font-weight:700;font-size:15px;white-space:nowrap;color:#f0f0ea;}
  .svc-price-sub{font-size:11px;color:#666662;white-space:nowrap;}
  .total-box{background:#141414;border:1px solid rgba(123,249,223,0.2);border-radius:16px;padding:28px 32px;margin-top:28px;}
  .total-label{font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#444440;margin-bottom:6px;}
  .total-value{font-size:28px;font-weight:800;letter-spacing:-.04em;color:#7BF9DF;}
  .total-value span{font-size:16px;font-weight:400;color:#444440;}
  .total-pmt{font-size:12px;color:#666662;margin-top:4px;}
  .steps{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px;}
  .step{background:#141414;border:1px solid rgba(255,255,255,0.06);border-radius:12px;padding:16px;display:flex;gap:12px;align-items:flex-start;}
  .step-n{width:26px;height:26px;border-radius:50%;background:#7BF9DF;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#0a0a0a;flex-shrink:0;}
  .step-text{font-size:13px;font-weight:500;color:#f0f0ea;}
  .footer{margin-top:60px;padding-top:24px;border-top:1px solid rgba(255,255,255,0.06);display:flex;justify-content:space-between;font-size:11px;color:#444440;}
  .validity{background:#141414;border:1px solid rgba(255,255,255,0.06);border-radius:10px;padding:12px 16px;font-size:12px;color:#666662;margin-top:24px;}
  pre{white-space:pre-wrap;font-family:'Inter',sans-serif;font-size:13px;line-height:1.9;color:#c0c0ba;}
</style></head><body>
<main class="page">
  <header class="header">
    <div><div class="logo-text">Respire Design</div><div class="logo-sub">Proposta Comercial</div></div>
    <div class="meta"><div>${answers.marca || "Cliente"}</div><div>${date}</div></div>
  </header>
  <section class="section"><pre>${escapeHtml(proposal)}</pre></section>
  <section class="section">
    <div class="section-label">Escopo detalhado</div>
    ${selectedServices
      .map(
        (service) => `
    <div class="svc-row">
      <div><div class="svc-name">${escapeHtml(service.name)}</div><div class="svc-eta">Prazo: ${escapeHtml(service.eta)}</div></div>
      <div><div class="svc-price">${fmt(service.min)}</div><div class="svc-price-sub">até ${fmt(service.max)}</div></div>
    </div>`,
      )
      .join("")}
    <div class="total-box">
      <div class="total-label">Investimento total</div>
      <div class="total-value">${fmt(total.mn)} <span>- ${fmt(total.mx)}</span></div>
      <div class="total-pmt">${paymentTerms(total.mn)}</div>
    </div>
  </section>
  <section class="section">
    <div class="section-label">Próximos passos</div>
    <div class="steps">
      <div class="step"><div class="step-n">1</div><div class="step-text">Aprovação da proposta</div></div>
      <div class="step"><div class="step-n">2</div><div class="step-text">Assinatura de contrato</div></div>
      <div class="step"><div class="step-n">3</div><div class="step-text">Pagamento do sinal</div></div>
      <div class="step"><div class="step-n">4</div><div class="step-text">Kick-off e início do projeto</div></div>
    </div>
    <div class="validity">Esta proposta é válida por 15 dias corridos a partir de ${date}.</div>
  </section>
  <footer class="footer"><div>Respire Design · ${date}</div><div>respiredesign.com.br</div></footer>
</main></body></html>`;

  const win = window.open("", "_blank");
  if (win) {
    win.document.write(html);
    win.document.close();
    setTimeout(() => win.print(), 500);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
