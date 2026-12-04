// Store global (Zustand) con las criptomonedas favoritas.
// Es estado global porque lo usan vistas distintas (listado y detalle) que no
// comparten un componente padre cercano, y porque debe sobrevivir a la recarga.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Clave con la que se guarda el store en localStorage. */
export const CLAVE_ALMACENAMIENTO = 'pulso-abierto-favoritos';

interface FavoritosState {
  /** Ids de las criptomonedas marcadas como favoritas. */
  favoritos: string[];
  /** Agrega el id si no estaba y lo quita si ya estaba. */
  alternarFavorito: (id: string) => void;
}

export const useFavoritosStore = create<FavoritosState>()(
  persist(
    (set) => ({
      favoritos: [],
      // Actualización inmutable: siempre se crea un arreglo nuevo.
      alternarFavorito: (id) =>
        set((estado) => ({
          favoritos: estado.favoritos.includes(id)
            ? estado.favoritos.filter((favorito) => favorito !== id)
            : [...estado.favoritos, id],
        })),
    }),
    {
      name: CLAVE_ALMACENAMIENTO,
      // Solo se persisten los favoritos (nunca funciones ni estados de carga/error).
      partialize: (estado) => ({ favoritos: estado.favoritos }),
    },
  ),
);

// Selectores: cada componente se suscribe solo a lo que necesita.
export const seleccionarAlternar = (estado: FavoritosState) => estado.alternarFavorito;
/** La cantidad es un dato derivado de la colección: no se guarda aparte. */
export const seleccionarCantidad = (estado: FavoritosState) => estado.favoritos.length;
/** Selector parametrizado: devuelve un booleano, así solo se re-renderiza si cambia ESE id. */
export const seleccionarEsFavorito = (id: string) => (estado: FavoritosState) =>
  estado.favoritos.includes(id);
