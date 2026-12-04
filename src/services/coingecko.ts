// Acceso a la API pública de CoinGecko.
// Es el único archivo que conoce la URL y los detalles de la solicitud:
// los componentes solo reciben datos del tipo Moneda.

import { IDS_MONEDAS } from '../types/moneda.ts';
import type { Escenario, Moneda } from '../types/moneda.ts';

const URL_BASE = 'https://api.coingecko.com/api/v3';

/** Forma de cada elemento que devuelve /coins/markets (solo los campos que usamos). */
interface MonedaApi {
  id: string;
  name: string;
  symbol: string;
  image: string;
  current_price: number;
  price_change_percentage_24h: number | null;
  market_cap: number | null;
  last_updated: string;
}

/** Error con un mensaje comprensible para mostrar en la interfaz. */
export class ErrorConsulta extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = 'ErrorConsulta';
  }
}

/** Comprueba que la respuesta tenga la forma esperada (un arreglo de monedas). */
function esListaMonedasApi(datos: unknown): datos is MonedaApi[] {
  return (
    Array.isArray(datos) &&
    datos.every(
      (item: unknown) =>
        typeof item === 'object' &&
        item !== null &&
        'id' in item &&
        typeof item.id === 'string' &&
        'name' in item &&
        typeof item.name === 'string' &&
        'current_price' in item &&
        typeof item.current_price === 'number',
    )
  );
}

/** Convierte un elemento de la API al tipo que usa la aplicación. */
function aMoneda(item: MonedaApi): Moneda {
  return {
    id: item.id,
    nombre: item.name,
    simbolo: item.symbol.toUpperCase(),
    imagen: item.image,
    precioUSD: item.current_price,
    variacion24h: item.price_change_percentage_24h,
    capitalizacion: item.market_cap,
    ultimaActualizacion: item.last_updated,
  };
}

const esperar = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Arma la URL según los ids pedidos y el escenario elegido. */
function construirUrl(ids: readonly string[], escenario: Escenario): string {
  if (escenario === 'error') {
    // Ruta inexistente: la API responde con un estado HTTP de error.
    return `${URL_BASE}/coins/ruta-inexistente`;
  }
  // En el escenario 'vacia' se pide un id inexistente: la API responde 200 con [].
  const idsConsulta = escenario === 'vacia' ? 'moneda-inexistente' : ids.join(',');
  return `${URL_BASE}/coins/markets?vs_currency=usd&ids=${idsConsulta}`;
}

/**
 * Consulta las criptomonedas indicadas mediante fetch.
 * Lanza ErrorConsulta si la conexión falla, si response.ok es false
 * o si el JSON no tiene el formato esperado.
 */
export async function obtenerMonedas(
  escenario: Escenario = 'real',
  ids: readonly string[] = IDS_MONEDAS,
): Promise<Moneda[]> {
  if (escenario === 'lenta') {
    await esperar(2500);
  }

  let response: Response;
  try {
    response = await fetch(construirUrl(ids, escenario), {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new ErrorConsulta('No se pudo conectar con el servicio. Revisa tu conexión a internet.');
  }

  if (!response.ok) {
    const detalle =
      response.status === 429
        ? 'Se realizaron demasiadas consultas seguidas. Espera un minuto.'
        : 'El servicio no pudo completar la solicitud.';
    throw new ErrorConsulta(`${detalle} (código HTTP ${response.status})`);
  }

  const datos: unknown = await response.json();
  if (!esListaMonedasApi(datos)) {
    throw new ErrorConsulta('La respuesta del servicio no tiene el formato esperado.');
  }
  return datos.map(aMoneda);
}

/** Consulta una sola criptomoneda (la usa la página de detalle). Devuelve null si no existe. */
export async function obtenerMoneda(id: string): Promise<Moneda | null> {
  const monedas = await obtenerMonedas('real', [id]);
  return monedas[0] ?? null;
}
