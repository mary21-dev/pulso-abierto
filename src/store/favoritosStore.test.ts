import { beforeEach, describe, expect, it } from 'vitest';
import { CLAVE_ALMACENAMIENTO, useFavoritosStore } from './favoritosStore.ts';

beforeEach(() => {
  useFavoritosStore.setState({ favoritos: [] });
  localStorage.clear();
});

describe('store de favoritos', () => {
  it('agrega y quita un favorito sin modificar el arreglo anterior (inmutable)', () => {
    const { alternarFavorito } = useFavoritosStore.getState();
    const antes = useFavoritosStore.getState().favoritos;

    alternarFavorito('bitcoin');
    const despuesDeAgregar = useFavoritosStore.getState().favoritos;
    expect(despuesDeAgregar).toEqual(['bitcoin']);
    expect(despuesDeAgregar).not.toBe(antes);
    expect(antes).toEqual([]);

    alternarFavorito('bitcoin');
    expect(useFavoritosStore.getState().favoritos).toEqual([]);
  });

  it('guarda en localStorage solo los favoritos y refleja también la eliminación', () => {
    const { alternarFavorito } = useFavoritosStore.getState();

    alternarFavorito('solana');
    const guardado = JSON.parse(localStorage.getItem(CLAVE_ALMACENAMIENTO) ?? '{}');
    expect(guardado.state).toEqual({ favoritos: ['solana'] }); // sin funciones ni otros estados

    alternarFavorito('solana');
    const tras = JSON.parse(localStorage.getItem(CLAVE_ALMACENAMIENTO) ?? '{}');
    expect(tras.state).toEqual({ favoritos: [] });
  });

  it('recupera los favoritos guardados al rehidratar (equivale a recargar la página)', async () => {
    localStorage.setItem(
      CLAVE_ALMACENAMIENTO,
      JSON.stringify({ state: { favoritos: ['ethereum'] }, version: 0 }),
    );

    await useFavoritosStore.persist.rehydrate();

    expect(useFavoritosStore.getState().favoritos).toEqual(['ethereum']);
  });
});
