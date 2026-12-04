import { seleccionarCantidad, useFavoritosStore } from '../store/favoritosStore.ts';
import type { Moneda } from '../types/moneda.ts';
import TarjetaMoneda from './TarjetaMoneda.tsx';

interface ListaMonedasProps {
  monedas: Moneda[];
}

/** Representa la colección de resultados y la cantidad de favoritas. */
function ListaMonedas({ monedas }: ListaMonedasProps) {
  // Dato derivado de la colección del store (no es otro estado).
  const cantidadFavoritas = useFavoritosStore(seleccionarCantidad);

  return (
    <>
      <p className="resumen-favoritas">
        Favoritas marcadas: <strong>{cantidadFavoritas}</strong>
      </p>
      <ul className="lista-monedas">
        {monedas.map((moneda) => (
          <li key={moneda.id}>
            <TarjetaMoneda moneda={moneda} />
          </li>
        ))}
      </ul>
    </>
  );
}

export default ListaMonedas;
