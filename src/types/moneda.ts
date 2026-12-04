// Tipos de datos que usa la aplicación.

/** Ids de las criptomonedas que admite la aplicación. */
export const IDS_MONEDAS = ['bitcoin', 'ethereum', 'solana'] as const;

/** Uno de los ids admitidos: 'bitcoin' | 'ethereum' | 'solana'. */
export type IdMoneda = (typeof IDS_MONEDAS)[number];

/** Escenarios que se pueden elegir en el formulario. */
export const ESCENARIOS = ['real', 'lenta', 'vacia', 'error'] as const;
export type Escenario = (typeof ESCENARIOS)[number];

/**
 * Texto visible de cada escenario. Al ser un Record<Escenario, string>, TypeScript
 * obliga a tener una etiqueta por cada escenario: la lista queda en un único lugar.
 */
export const ETIQUETAS_ESCENARIO: Record<Escenario, string> = {
  real: 'Consulta real a la API',
  lenta: 'Consulta real con demora (ver estado de carga)',
  vacia: 'Simular respuesta sin resultados',
  error: 'Simular error del servicio',
};

/** Datos de una criptomoneda tal como los usa la interfaz. */
export interface Moneda {
  id: string;
  nombre: string;
  simbolo: string;
  imagen: string;
  precioUSD: number;
  variacion24h: number | null;
  capitalizacion: number | null;
  ultimaActualizacion: string;
}

/** Comprueba si un texto (por ejemplo, el :id de la URL) es un id admitido. */
export function esIdMoneda(valor: string | undefined): valor is IdMoneda {
  return IDS_MONEDAS.includes(valor as IdMoneda);
}
