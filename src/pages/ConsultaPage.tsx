import { useState } from 'react';
import EstadoConsulta from '../components/EstadoConsulta.tsx';
import type { TipoEstado } from '../components/EstadoConsulta.tsx';
import FormularioConsulta from '../components/FormularioConsulta.tsx';
import ListaMonedas from '../components/ListaMonedas.tsx';
import { useMonedas } from '../hooks/useMonedas.ts';
import type { EstadoDatos } from '../hooks/useMonedas.ts';
import type { DatosConsulta } from '../schemas/consulta.ts';
import { formatearFechaHora } from '../utils/formato.ts';

/** Quita tildes y pasa a minúsculas para comparar textos. */
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/**
 * Decide qué estado comunicar y con qué texto. Es una función pura:
 * solo depende de sus parámetros, no usa estado ni modifica nada.
 */
function describirEstado(
  estado: EstadoDatos,
  cantidadVisibles: number,
  busqueda: string,
): { tipo: TipoEstado; detalle: string } {
  switch (estado.tipo) {
    case 'inicial':
      return {
        tipo: 'inicial',
        detalle: 'Todavía no se realizó ninguna consulta. Presiona «Consultar precios» para comenzar.',
      };
    case 'carga':
      return { tipo: 'carga', detalle: 'Consultando los precios en CoinGecko. Espera un momento…' };
    case 'error':
      return { tipo: 'error', detalle: `${estado.mensaje} Puedes volver a intentarlo.` };
    case 'resultado':
      if (estado.monedas.length === 0) {
        return {
          tipo: 'vacio',
          detalle:
            'La consulta se realizó correctamente, pero el servicio no devolvió ninguna criptomoneda.',
        };
      }
      if (cantidadVisibles === 0) {
        return { tipo: 'vacio', detalle: `Ninguna criptomoneda coincide con «${busqueda}».` };
      }
      return {
        tipo: 'resultado',
        detalle: `Se muestran ${cantidadVisibles} de ${estado.monedas.length} criptomonedas (${formatearFechaHora(estado.fecha)}).`,
      };
  }
}

/** Página de consulta y resultados. */
function ConsultaPage() {
  // Criterios de la última consulta válida (null = todavía no se consultó).
  const [criterios, setCriterios] = useState<DatosConsulta | null>(null);
  const estado = useMonedas(criterios);

  // Datos derivados: se calculan a partir de los datos originales y los criterios.
  const monedas = estado.tipo === 'resultado' ? estado.monedas : [];
  const busqueda = normalizar(criterios?.busqueda ?? '');
  const visibles = monedas.filter(
    (m) => normalizar(m.nombre).includes(busqueda) || normalizar(m.simbolo).includes(busqueda),
  );
  const cantidad = visibles.length;

  function reintentar() {
    // Objeto nuevo => el hook vuelve a consultar. Si se estaba simulando un
    // error, el reintento usa la consulta real (como en la Actividad 1).
    setCriterios((previos) =>
      previos === null
        ? null
        : { ...previos, escenario: previos.escenario === 'error' ? 'real' : previos.escenario },
    );
  }

  const { tipo, detalle } = describirEstado(estado, cantidad, criterios?.busqueda ?? '');

  return (
    <>
      <title>Pulso Abierto - Consulta de criptomonedas</title>

      <section className="panel" aria-labelledby="titulo-consulta">
        <h2 id="titulo-consulta">Consulta de precios</h2>
        <FormularioConsulta cargando={estado.tipo === 'carga'} onConsultar={setCriterios} />
      </section>

      <section className="panel" aria-labelledby="titulo-estado">
        <h2 id="titulo-estado">Estado de la consulta</h2>
        <EstadoConsulta tipo={tipo} detalle={detalle} onReintentar={reintentar} />
      </section>

      <section className="panel panel-ancho" aria-labelledby="titulo-resultados">
        <h2 id="titulo-resultados">Resultados</h2>
        <div aria-busy={estado.tipo === 'carga'}>
          {tipo === 'resultado' ? (
            <ListaMonedas monedas={visibles} />
          ) : (
            <p className="sin-datos">
              {tipo === 'error'
                ? 'No se pudieron cargar los resultados.'
                : tipo === 'vacio'
                  ? 'No hay criptomonedas para mostrar.'
                  : 'Aún no hay resultados para mostrar.'}
            </p>
          )}
        </div>
      </section>
    </>
  );
}

export default ConsultaPage;
