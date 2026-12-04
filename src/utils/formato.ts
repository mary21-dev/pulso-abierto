// Funciones para mostrar números y fechas en formato local.

const formatoUSD = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'code',
  maximumFractionDigits: 2,
});

const formatoCompacto = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'USD',
  currencyDisplay: 'code',
  notation: 'compact',
  maximumFractionDigits: 2,
});

const formatoPorcentaje = new Intl.NumberFormat('es-AR', {
  style: 'percent',
  signDisplay: 'exceptZero',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatearUSD(valor: number): string {
  return formatoUSD.format(valor);
}

export function formatearCompacto(valor: number | null): string {
  return valor === null ? 'Sin datos' : formatoCompacto.format(valor);
}

export function formatearPorcentaje(valor: number | null): string {
  // La API da el porcentaje como 1.23 (= 1,23 %); Intl espera 0.0123.
  return valor === null ? 'Sin datos' : formatoPorcentaje.format(valor / 100);
}

export function formatearFechaHora(fecha: Date | string): string {
  return new Date(fecha).toLocaleString('es-AR');
}
