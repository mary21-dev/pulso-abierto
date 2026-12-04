import { Link, useParams } from 'react-router';
import BotonFavorito from '../components/BotonFavorito.tsx';
import EstadoConsulta from '../components/EstadoConsulta.tsx';
import { useMoneda } from '../hooks/useMonedas.ts';
import { esIdMoneda } from '../types/moneda.ts';
import {
  formatearCompacto,
  formatearFechaHora,
  formatearPorcentaje,
  formatearUSD,
} from '../utils/formato.ts';

/** Página de detalle: se reconstruye solo a partir del :id de la URL. */
function DetallePage() {
  const { id } = useParams();
  const idValido = esIdMoneda(id);

  // Si el id no es admitido, no se consulta la API (se pasa null).
  const { estado, reintentar } = useMoneda(idValido ? id : null);

  const volver = (
    <p>
      <Link to="/">← Volver a la consulta</Link>
    </p>
  );

  if (!idValido || estado.tipo === 'no-encontrada') {
    return (
      <section className="panel panel-ancho" aria-labelledby="titulo-detalle">
        <title>Criptomoneda no encontrada - Pulso Abierto</title>
        <h2 id="titulo-detalle">Criptomoneda no encontrada</h2>
        <p>
          La criptomoneda «{id}» no existe o no está incluida en esta aplicación. Las disponibles
          son Bitcoin, Ethereum y Solana.
        </p>
        {volver}
      </section>
    );
  }

  return (
    <section className="panel panel-ancho" aria-labelledby="titulo-detalle">
      {estado.tipo === 'resultado' ? (
        <>
          <title>{`${estado.moneda.nombre} - Pulso Abierto`}</title>
          <div className="detalle-encabezado">
            <img src={estado.moneda.imagen} alt="" width={56} height={56} />
            <h2 id="titulo-detalle">
              {estado.moneda.nombre} <span className="tarjeta-simbolo">({estado.moneda.simbolo})</span>
            </h2>
          </div>
          <dl className="detalle-datos">
            <div>
              <dt>Precio actual</dt>
              <dd>{formatearUSD(estado.moneda.precioUSD)}</dd>
            </div>
            <div>
              <dt>Variación en 24 h</dt>
              <dd>{formatearPorcentaje(estado.moneda.variacion24h)}</dd>
            </div>
            <div>
              <dt>Capitalización de mercado</dt>
              <dd>{formatearCompacto(estado.moneda.capitalizacion)}</dd>
            </div>
            <div>
              <dt>Última actualización</dt>
              <dd>{formatearFechaHora(estado.moneda.ultimaActualizacion)}</dd>
            </div>
          </dl>
          <p>
            <BotonFavorito id={estado.moneda.id} />
          </p>
        </>
      ) : (
        <>
          <h2 id="titulo-detalle">Detalle de la criptomoneda</h2>
          <EstadoConsulta
            tipo={estado.tipo === 'carga' ? 'carga' : 'error'}
            detalle={
              estado.tipo === 'carga'
                ? 'Consultando los datos de la criptomoneda…'
                : `${estado.mensaje} Puedes volver a intentarlo.`
            }
            onReintentar={reintentar}
          />
        </>
      )}
      {volver}
    </section>
  );
}

export default DetallePage;
