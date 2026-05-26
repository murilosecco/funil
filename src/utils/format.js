export const fmt = (value) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 0,
  });

export const paymentTerms = (total) => {
  if (total <= 10000) return "50% aprovação / 50% entrega";
  if (total <= 25000) return "40% entrada · 30% parcial · 30% entrega";
  return "30% entrada + parcelas mensais";
};

export const hexToRgb = (hex) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
};
