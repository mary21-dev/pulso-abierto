import { Link } from 'react-router';
import { seleccionarEsFavorito, useFavoritosStore } from '../store/favoritosStore.ts';
import type { Moneda } from '../types/moneda.ts';
import { formatearPorcentaje, formatearUSD } from '../utils/formato.ts';
import BotonFavorito from './BotonFavorito.tsx';

interface TarjetaMonedaProps {
  moneda: Moneda;
}

/** Representa una criptomoneda. Se reutiliza para cada elemento del listado. */
function TarjetaMoneda({ moneda }: TarjetaMonedaProps) {
  const esFavorita = useFavoritosStore(seleccionarEsFavorito(moneda.id));
  const variacion = moneda.variacion24h ?? 0;

  return (
    <article className={esFavorita ? 'tarjeta tarjeta-favorita' : 'tarjeta'}>
      <header className="tarjeta-encabezado">
        <img src={moneda.imagen} alt="" width={40} height={40} />
        <div>
          <h3 className="tarjeta-titulo">{moneda.nombre}</h3>
          <p className="tarjeta-simbolo">{moneda.simbolo}</p>
        </div>
      </header>

      <p className="tarjeta-precio">{formatearUSD(moneda.precioUSD)}</p>
      <p className={variacion >= 0 ? 'variacion sube' : 'variacion baja'}>
        <span aria-hidden="true">{variacion >= 0 ? '▲' : '▼'}</span>{' '}
        {formatearPorcentaje(moneda.variacion24h)} en 24 h
      </p>

      <div className="tarjeta-acciones">
        {/* Botón: marca o desmarca la favorita (estado global en Zustand). */}
        <BotonFavorito id={moneda.id} />

        {/* Enlace: navega a otra página (detalle). */}
        <Link className="btn btn-enlace" to={`/criptomonedas/${moneda.id}`}>
          Ver detalle<span className="sr-only"> de {moneda.nombre}</span>
        </Link>
      </div>
    </article>
  );
}

export default TarjetaMoneda;
