import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MONEDAS_PRUEBA } from '../test/datos.ts';
import { useFavoritosStore } from '../store/favoritosStore.ts';
import ConsultaPage from './ConsultaPage.tsx';

// Se simula el servicio: las pruebas nunca llaman a CoinGecko.
vi.mock('../services/coingecko.ts', async (importarOriginal) => ({
  ...(await importarOriginal<typeof import('../services/coingecko.ts')>()),
  obtenerMonedas: vi.fn(),
}));
import { ErrorConsulta, obtenerMonedas } from '../services/coingecko.ts';
const obtenerMonedasSimulada = vi.mocked(obtenerMonedas);

function renderizar() {
  render(
    <MemoryRouter>
      <ConsultaPage />
    </MemoryRouter>,
  );
}

const botonConsultar = () => screen.getByRole('button', { name: /consultar precios|consultando/i });

beforeEach(() => {
  obtenerMonedasSimulada.mockReset();
  useFavoritosStore.setState({ favoritos: [] });
});

describe('A. Favoritos', () => {
  it('permite marcar y desmarcar una criptomoneda y la interfaz refleja el cambio', async () => {
    const usuario = userEvent.setup();
    obtenerMonedasSimulada.mockResolvedValue(MONEDAS_PRUEBA);
    renderizar();
    await usuario.click(botonConsultar());
    await screen.findByText('Ethereum');

    const tarjeta = screen.getByRole('heading', { name: 'Ethereum' }).closest('article')!;
    const marcar = within(tarjeta).getByRole('button', { name: 'Marcar como favorita' });
    expect(marcar).toHaveAttribute('aria-pressed', 'false');

    await usuario.click(marcar);

    const quitar = within(tarjeta).getByRole('button', { name: 'Quitar de favoritas' });
    expect(quitar).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/favoritas marcadas/i)).toHaveTextContent('Favoritas marcadas: 1');

    await usuario.click(quitar);

    expect(within(tarjeta).getByRole('button', { name: 'Marcar como favorita' })).toBeVisible();
    expect(screen.getByText(/favoritas marcadas/i)).toHaveTextContent('Favoritas marcadas: 0');
  });

  it('conserva los favoritos aunque se vuelva a consultar (problema detectado en el Módulo 2)', async () => {
    const usuario = userEvent.setup();
    obtenerMonedasSimulada.mockResolvedValue(MONEDAS_PRUEBA);
    renderizar();
    await usuario.click(botonConsultar());
    await screen.findByText('Ethereum');
    await usuario.click(screen.getAllByRole('button', { name: 'Marcar como favorita' })[1]);

    await usuario.click(botonConsultar()); // nueva consulta: la lista se vuelve a montar
    await screen.findByText('Ethereum');

    expect(screen.getByText(/favoritas marcadas/i)).toHaveTextContent('Favoritas marcadas: 1');
    expect(screen.getAllByRole('button', { name: 'Quitar de favoritas' })).toHaveLength(1);
  });
});

describe('B. Consulta de datos', () => {
  it('muestra la carga y luego el resultado exitoso', async () => {
    const usuario = userEvent.setup();
    let resolver!: (m: typeof MONEDAS_PRUEBA) => void;
    obtenerMonedasSimulada.mockReturnValue(new Promise((r) => (resolver = r)));
    renderizar();

    await usuario.click(botonConsultar());
    expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
    expect(botonConsultar()).toBeDisabled(); // bloqueo temporal de nuevas consultas

    resolver(MONEDAS_PRUEBA);

    expect(await screen.findByText('Bitcoin')).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('Se muestran 3 de 3 criptomonedas');
    expect(screen.getAllByRole('article')).toHaveLength(3);
  });

  it('con una respuesta sin datos muestra el mensaje correspondiente', async () => {
    const usuario = userEvent.setup();
    obtenerMonedasSimulada.mockResolvedValue([]);
    renderizar();

    await usuario.click(botonConsultar());

    expect(await screen.findByText('Sin resultados')).toBeVisible();
    expect(screen.getByText('No hay criptomonedas para mostrar.')).toBeVisible();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });
});

describe('C. Error y recuperación', () => {
  it('muestra un mensaje comprensible con la acción de reintento y se recupera al usarla', async () => {
    const usuario = userEvent.setup();
    obtenerMonedasSimulada
      .mockRejectedValueOnce(
        new ErrorConsulta('El servicio no pudo completar la solicitud. (código HTTP 500)'),
      )
      .mockResolvedValueOnce(MONEDAS_PRUEBA);
    renderizar();

    await usuario.click(botonConsultar());

    expect(await screen.findByText(/código HTTP 500/)).toBeVisible();
    const reintentar = screen.getByRole('button', { name: 'Volver a intentar la consulta' });

    await usuario.click(reintentar);

    expect(await screen.findByText('Bitcoin')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Volver a intentar la consulta' })).not.toBeInTheDocument();
  });
});
