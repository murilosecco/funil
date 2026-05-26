export async function submitLead({ answers, selectedServices, total }) {
  const response = await fetch("/api/notion-lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      answers,
      selectedServices: selectedServices.map((service) => ({
        id: service.id,
        name: service.name,
        category: service.cat,
        min: service.min,
        max: service.max,
      })),
      total,
    }),
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || "Não foi possível salvar o lead no Notion.");
  }

  return payload;
}
