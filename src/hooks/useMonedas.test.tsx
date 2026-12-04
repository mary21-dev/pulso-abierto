import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MONEDAS_PRUEBA } from '../test/datos.ts';
import { useMonedas } from './useMonedas.ts';

vi.mock('../services/coingecko.ts', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('../services/coingecko.ts')>()),
  obtenerMonedas: vi.fn(),
}));
import { obtenerMonedas } from '../services/coingecko.ts';
const obtenerMonedasSimulada = vi.mocked(obtenerMonedas);

beforeEach(() => obtenerMonedasSimulada.mockReset());

describe('useMonedas: consulta vigente', () => {
  it('descarta la respuesta de una consulta anterior si ya hay una más reciente', async () => {
    let resolverPrimera!: (m: typeof MONEDAS_PRUEBA) => void;
    obtenerMonedasSimulada
      .mockReturnValueOnce(new Promise((r) => (resolverPrimera = r))) // lenta
      .mockResolvedValueOnce([MONEDAS_PRUEBA[2]]); // rápida

    const { result, rerender } = renderHook(
      ({ solicitud }) => useMonedas(solicitud),
      { initialProps: { solicitud: { escenario: 'real' as const } } },
    );
    rerender({ solicitud: { escenario: 'real' as const } }); // segunda consulta

    await waitFor(() => expect(result.current.tipo).toBe('resultado'));
    await act(async () => resolverPrimera(MONEDAS_PRUEBA)); // llega tarde la primera

    expect(result.current).toMatchObject({ tipo: 'resultado', monedas: [{ id: 'solana' }] });
  });
});
