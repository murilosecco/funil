const NOTION_VERSION = "2022-06-28";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método não permitido." });
  }

  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;

  if (!token || !databaseId) {
    return res.status(500).json({
      error: "Configuração do Notion ausente. Defina NOTION_TOKEN e NOTION_DATABASE_ID na Vercel.",
    });
  }

  try {
    const { answers = {}, selectedServices = [], total = {} } = req.body || {};
    validateLead(answers);

    const database = await notionRequest(`/databases/${databaseId}`, { token });
    const properties = buildNotionProperties(database.properties, {
      answers,
      selectedServices,
      total,
    });

    const page = await notionRequest("/pages", {
      token,
      method: "POST",
      body: {
        parent: { database_id: databaseId },
        properties,
      },
    });

    return res.status(200).json({
      ok: true,
      pageId: page.id,
      url: page.url,
    });
  } catch (error) {
    return res.status(error.status || 500).json({
      error: error.message || "Erro inesperado ao enviar lead para o Notion.",
    });
  }
}

async function notionRequest(path, { token, method = "GET", body }) {
  const response = await fetch(`https://api.notion.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "Notion-Version": NOTION_VERSION,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || "Erro na API do Notion.");
    error.status = response.status;
    throw error;
  }

  return payload;
}

function validateLead(answers) {
  const required = [
    ["nome_contato", "Nome do contato"],
    ["email", "Email"],
    ["whatsapp", "WhatsApp"],
    ["marca", "Nome da empresa"],
  ];

  const missing = required.filter(([key]) => !String(answers[key] || "").trim()).map(([, label]) => label);
  if (missing.length > 0) {
    const error = new Error(`Preencha os campos obrigatórios: ${missing.join(", ")}.`);
    error.status = 400;
    throw error;
  }
}

function buildNotionProperties(schema, { answers, selectedServices, total }) {
  const services = selectedServices.map((service) => service.name);
  const observations = [
    answers.observacoes,
    answers.publico ? `Público-alvo: ${answers.publico}` : "",
    Array.isArray(answers.canais) && answers.canais.length ? `Canais: ${answers.canais.join(", ")}` : "",
    answers.produto_fisico ? `Produto físico com embalagem: ${answers.produto_fisico}` : "",
    answers.materiais ? `Materiais para PDV: ${answers.materiais}` : "",
    answers.digital_q ? `Presença digital: ${answers.digital_q}` : "",
    total.mn && total.mx ? `Investimento calculado: R$ ${total.mn} - R$ ${total.mx}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const values = {
    "Nome da Empresa": answers.marca,
    Budget: answers.orcamento || formatBudget(total),
    Cidade: answers.cidade,
    "Como nos encontrou": answers.como_encontrou,
    "Data de Entrada": new Date().toISOString().slice(0, 10),
    Email: answers.email,
    "Momento da Marca": answers.momento,
    "Nome do Contato": answers.nome_contato,
    "Observações": observations,
    Prazo: answers.prazo,
    Segmento: answers.segmento,
    "Serviços Solicitados": services,
    Status: "Novo Lead",
    WhatsApp: answers.whatsapp,
  };

  return Object.entries(values).reduce((acc, [name, value]) => {
    if (!schema[name] || isEmpty(value)) return acc;
    const property = toNotionProperty(schema[name], value);
    if (property) acc[name] = property;
    return acc;
  }, {});
}

function toNotionProperty(definition, value) {
  switch (definition.type) {
    case "title":
      return { title: richText(value) };
    case "rich_text":
      return { rich_text: richText(Array.isArray(value) ? value.join(", ") : value) };
    case "email":
      return { email: String(value) };
    case "phone_number":
      return { phone_number: String(value) };
    case "date":
      return { date: { start: String(value) } };
    case "number":
      return { number: parseNumber(value) };
    case "select":
      return { select: { name: String(Array.isArray(value) ? value[0] : value) } };
    case "multi_select":
      return { multi_select: arrayValue(value).map((item) => ({ name: String(item) })) };
    case "status":
      return { status: { name: String(value) } };
    case "url":
      return { url: String(value) };
    default:
      return null;
  }
}

function richText(value) {
  return [{ type: "text", text: { content: String(value).slice(0, 2000) } }];
}

function arrayValue(value) {
  return Array.isArray(value) ? value.filter(Boolean) : String(value).split(",").map((item) => item.trim()).filter(Boolean);
}

function parseNumber(value) {
  if (typeof value === "number") return value;
  const firstNumber = String(value).match(/\d[\d.,]*/)?.[0] || "";
  const parsed = Number(firstNumber.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

function formatBudget(total) {
  if (!total.mn || !total.mx) return "";
  return `R$ ${total.mn} - R$ ${total.mx}`;
}

function isEmpty(value) {
  return value == null || value === "" || (Array.isArray(value) && value.length === 0);
}
