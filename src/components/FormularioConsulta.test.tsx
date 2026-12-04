import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import FormularioConsulta from './FormularioConsulta.tsx';

describe('FormularioConsulta', () => {
  it('ofrece las cuatro opciones de «Tipo de consulta» con sus textos', () => {
    render(<FormularioConsulta cargando={false} onConsultar={vi.fn()} />);

    const opciones = screen.getAllByRole('option').map((opcion) => opcion.textContent);

    expect(opciones).toEqual([
      'Consulta real a la API',
      'Consulta real con demora (ver estado de carga)',
      'Simular respuesta sin resultados',
      'Simular error del servicio',
    ]);
  });

  it('con un texto de un solo carácter muestra el error y no consulta', async () => {
    const usuario = userEvent.setup();
    const alConsultar = vi.fn();
    render(<FormularioConsulta cargando={false} onConsultar={alConsultar} />);

    await usuario.type(screen.getByLabelText('Buscar criptomoneda'), 'a');
    await usuario.click(screen.getByRole('button', { name: 'Consultar precios' }));

    expect(screen.getByText(/al menos 2 caracteres/i)).toBeVisible();
    expect(screen.getByLabelText('Buscar criptomoneda')).toBeInvalid();
    expect(alConsultar).not.toHaveBeenCalled();
  });

  it('con datos válidos consulta con el texto sin espacios sobrantes y el tipo elegido', async () => {
    const usuario = userEvent.setup();
    const alConsultar = vi.fn();
    render(<FormularioConsulta cargando={false} onConsultar={alConsultar} />);

    await usuario.type(screen.getByLabelText('Buscar criptomoneda'), '  bit  ');
    await usuario.selectOptions(screen.getByLabelText('Tipo de consulta'), 'vacia');
    await usuario.click(screen.getByRole('button', { name: 'Consultar precios' }));

    expect(alConsultar).toHaveBeenCalledWith({ busqueda: 'bit', escenario: 'vacia' });
  });
});
