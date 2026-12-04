import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorConsulta, obtenerMonedas } from './coingecko.ts';

const fetchSimulado = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchSimulado);
});

afterEach(() => {
  fetchSimulado.mockReset();
  vi.unstubAllGlobals();
});

const respuestaApi = [
  {
    id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', image: 'https://img/btc.png',
    current_price: 64210.5, price_change_percentage_24h: 1.23, market_cap: 1.27e12,
    last_updated: '2026-12-03T12:00:00Z',
  },
];

describe('obtenerMonedas (servicio)', () => {
  it('con respuesta exitosa devuelve los datos con la forma que usa la aplicación', async () => {
    fetchSimulado.mockResolvedValue({ ok: true, status: 200, json: async () => respuestaApi });

    const monedas = await obtenerMonedas();

    expect(monedas).toEqual([
      {
        id: 'bitcoin', nombre: 'Bitcoin', simbolo: 'BTC', imagen: 'https://img/btc.png',
        precioUSD: 64210.5, variacion24h: 1.23, capitalizacion: 1.27e12,
        ultimaActualizacion: '2026-12-03T12:00:00Z',
      },
    ]);
    const urlLlamada = String(fetchSimulado.mock.calls[0][0]);
    expect(urlLlamada).toContain('api.coingecko.com');
    expect(urlLlamada).toContain('ids=bitcoin,ethereum,solana');
  });

  it('con ok: false lanza un ErrorConsulta con mensaje comprensible y el código HTTP', async () => {
    fetchSimulado.mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });

    const promesa = obtenerMonedas();

    await expect(promesa).rejects.toBeInstanceOf(ErrorConsulta);
    await expect(promesa).rejects.toThrow('código HTTP 500');
  });

  it('con 429 avisa que se hicieron demasiadas consultas', async () => {
    fetchSimulado.mockResolvedValue({ ok: false, status: 429, json: async () => ({}) });
    await expect(obtenerMonedas()).rejects.toThrow('demasiadas consultas');
  });

  it('si falla la conexión lanza un ErrorConsulta', async () => {
    fetchSimulado.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(obtenerMonedas()).rejects.toThrow('No se pudo conectar');
  });

  it('si el JSON no tiene el formato esperado lanza un ErrorConsulta', async () => {
    fetchSimulado.mockResolvedValue({ ok: true, status: 200, json: async () => ({ error: 'x' }) });
    await expect(obtenerMonedas()).rejects.toThrow('formato esperado');
  });
});
