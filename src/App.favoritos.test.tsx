import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import App from './App.tsx';
import { MONEDAS_PRUEBA } from './test/datos.ts';
import { useFavoritosStore } from './store/favoritosStore.ts';

vi.mock('./services/coingecko.ts', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('./services/coingecko.ts')>()),
  obtenerMonedas: vi.fn(),
  obtenerMoneda: vi.fn(),
}));
import { obtenerMoneda, obtenerMonedas } from './services/coingecko.ts';

beforeEach(() => {
  vi.mocked(obtenerMonedas).mockResolvedValue(MONEDAS_PRUEBA);
  vi.mocked(obtenerMoneda).mockImplementation(
    async (id) => MONEDAS_PRUEBA.find((m) => m.id === id) ?? null,
  );
  useFavoritosStore.setState({ favoritos: [] });
});

it('el cambio hecho en el listado se ve en el detalle y viceversa', async () => {
  const usuario = userEvent.setup();
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  );

  // 1. Se marca Ethereum en el listado.
  await usuario.click(screen.getByRole('button', { name: 'Consultar precios' }));
  const tarjeta = (await screen.findByRole('heading', { name: 'Ethereum' })).closest('article')!;
  await usuario.click(within(tarjeta).getByRole('button', { name: 'Marcar como favorita' }));

  // 2. En el detalle ya aparece marcada.
  // \s* porque jsdom calcula el nombre accesible sin el espacio antes de «de»
  // (en Chromium real el nombre es «Ver detalle de Ethereum»).
  await usuario.click(screen.getByRole('link', { name: /ver detalle\s*de\s*ethereum/i }));
  const enDetalle = await screen.findByRole('button', { name: 'Quitar de favoritas' });
  expect(enDetalle).toHaveAttribute('aria-pressed', 'true');

  // 3. Se desmarca en el detalle y al volver al listado también está desmarcada.
  await usuario.click(enDetalle);
  await usuario.click(screen.getByRole('link', { name: /volver a la consulta/i }));
  await usuario.click(screen.getByRole('button', { name: 'Consultar precios' }));
  const tarjetaDeNuevo = (await screen.findByRole('heading', { name: 'Ethereum' })).closest('article')!;
  expect(within(tarjetaDeNuevo).getByRole('button', { name: 'Marcar como favorita' })).toBeVisible();
});
