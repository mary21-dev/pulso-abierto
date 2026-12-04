import { useEffect, useState } from 'react';
import { ErrorConsulta, obtenerMoneda, obtenerMonedas } from '../services/coingecko.ts';
import type { Escenario, Moneda } from '../types/moneda.ts';

/** Estado de una consulta de varias monedas. */
export type EstadoDatos =
  | { tipo: 'inicial' }
  | { tipo: 'carga' }
  | { tipo: 'resultado'; monedas: Moneda[]; fecha: Date }
  | { tipo: 'error'; mensaje: string };

function mensajeDeError(error: unknown): string {
  return error instanceof ErrorConsulta ? error.message : 'Ocurrió un error inesperado.';
}

/**
 * Coordina la consulta de las monedas. Recibe una "solicitud" (objeto nuevo en
 * cada envío del formulario) o null si todavía no se consultó nada.
 */
export function useMonedas(solicitud: { escenario: Escenario } | null): EstadoDatos {
  const [estado, setEstado] = useState<EstadoDatos>({ tipo: 'inicial' });

  useEffect(() => {
    if (solicitud === null) return;

    // Evita resultados desactualizados: si llega una solicitud nueva antes de
    // que termine esta, la limpieza marca esta respuesta como no vigente.
    let vigente = true;
    setEstado({ tipo: 'carga' });

    obtenerMonedas(solicitud.escenario)
      .then((monedas) => {
        if (vigente) setEstado({ tipo: 'resultado', monedas, fecha: new Date() });
      })
      .catch((error: unknown) => {
        if (vigente) setEstado({ tipo: 'error', mensaje: mensajeDeError(error) });
      });

    return () => {
      vigente = false;
    };
  }, [solicitud]);

  return estado;
}

/** Estado de la consulta de una sola moneda (página de detalle). */
export type EstadoDetalle =
  | { tipo: 'carga' }
  | { tipo: 'resultado'; moneda: Moneda }
  | { tipo: 'no-encontrada' }
  | { tipo: 'error'; mensaje: string };

/** Consulta una moneda por id. Devuelve el estado y una función para reintentar. */
export function useMoneda(id: string | null) {
  const [estado, setEstado] = useState<EstadoDetalle>({ tipo: 'carga' });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (id === null) return;

    let vigente = true;
    setEstado({ tipo: 'carga' });

    obtenerMoneda(id)
      .then((moneda) => {
        if (!vigente) return;
        setEstado(moneda ? { tipo: 'resultado', moneda } : { tipo: 'no-encontrada' });
      })
      .catch((error: unknown) => {
        if (vigente) setEstado({ tipo: 'error', mensaje: mensajeDeError(error) });
      });

    return () => {
      vigente = false;
    };
  }, [id, intento]);

  // Forma funcional: el nuevo valor depende del anterior.
  const reintentar = () => setIntento((previo) => previo + 1);

  return { estado, reintentar };
}
