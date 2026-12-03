// Formatea un valor como pesos colombianos, sin decimales: $ 2.500.000
const formatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export const formatPrice = (value) => formatter.format(Number(value) || 0);