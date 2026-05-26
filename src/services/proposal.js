import { QUESTIONS } from "../data/questions";
import { fmt, paymentTerms } from "../utils/format";

export async function createProposal({ answers, selectedServices, total }) {
  const endpoint = import.meta.env.VITE_PROPOSAL_API_URL;
  if (endpoint) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers,
        services: selectedServices,
        total,
        paymentTerms: paymentTerms(total.mn),
      }),
    });

    if (!response.ok) throw new Error("Não foi possível gerar a proposta pelo endpoint configurado.");
    const data = await response.json();
    if (typeof data.proposal === "string" && data.proposal.length > 50) return data.proposal;
  }

  return buildFallbackProposal(answers, selectedServices);
}

export function buildBriefing(answers) {
  return Object.entries(answers)
    .map(([key, value]) => {
      const question = QUESTIONS.find((item) => item.id === key);
      return `${question?.label || key}: ${Array.isArray(value) ? value.join(", ") : value}`;
    })
    .join("\n");
}

export function buildFallbackProposal(answers, selectedServices) {
  const brand = answers.marca || "Cliente";
  const segment = answers.segmento || "design";

  return `TÍTULO DO PROJETO
${brand} - Identidade Visual e Posicionamento de Marca

RESUMO ESTRATÉGICO
A Respire Design foi convidada a construir a identidade de ${brand}, no segmento de ${segment}. Nossa abordagem parte do entendimento estratégico do negócio para criar uma marca que não apenas pareça bonita, mas que comunique valor, gere desejo e suporte o crescimento a longo prazo.

ESCOPO DO PROJETO
${selectedServices
  .map(
    (service) => `${service.name}
${service.desc}

Itens incluídos:
${service.items.map((item) => `- ${item.replace("* ", "")}`).join("\n")}`,
  )
  .join("\n\n--\n\n")}

DIFERENCIAIS ESTRATÉGICOS
- Estratégia antes da execução criativa
- Sistema de identidade escalável para expansão futura
- Entregáveis com especificações técnicas para produção
- Acompanhamento em todas as etapas com até 2 revisões por fase

IMPORTANTE
- Revisões inclusas: até 2 rodadas por etapa
- Arquivos finais em AI, PDF, PNG e formatos solicitados
- Não inclui impressão, produção física ou desenvolvimento de sites

PRAZO ESTIMADO
${selectedServices.map((service) => `${service.name}: ${service.eta}`).join(" · ")}`;
}

export function buildPrompt({ answers, selectedServices, total }) {
  const scope = selectedServices.map((service) => `- ${service.name}: ${fmt(service.min)} - ${fmt(service.max)} | ${service.eta}`).join("\n");

  return `Você é o consultor estratégico da Respire Design, estúdio premium de branding.

Gere uma proposta comercial completa. Texto pronto para PDF, profissional, estratégico, humano, alto valor percebido.

BRIEFING:
${buildBriefing(answers)}

SERVIÇOS:
${scope}

TOTAL: ${fmt(total.mn)} - ${fmt(total.mx)}
PARCELAMENTO: ${paymentTerms(total.mn)}
VALIDADE: 15 dias corridos`;
}
