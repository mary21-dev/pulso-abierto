import {
  seleccionarAlternar,
  seleccionarEsFavorito,
  useFavoritosStore,
} from '../store/favoritosStore.ts';

interface BotonFavoritoProps {
  id: string;
}

/** Botón para marcar o desmarcar una criptomoneda. Lo usan el listado y el detalle. */
function BotonFavorito({ id }: BotonFavoritoProps) {
  const esFavorita = useFavoritosStore(seleccionarEsFavorito(id));
  const alternar = useFavoritosStore(seleccionarAlternar);

  return (
    <button
      type="button"
      className="btn btn-favorita"
      aria-pressed={esFavorita}
      onClick={() => alternar(id)}
    >
      <span aria-hidden="true">{esFavorita ? '★' : '☆'}</span>{' '}
      {esFavorita ? 'Quitar de favoritas' : 'Marcar como favorita'}
    </button>
  );
}

export default BotonFavorito;
