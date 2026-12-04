import { z } from 'zod';
import { ESCENARIOS } from '../types/moneda.ts';

/** Esquema de validación del formulario de consulta. */
export const esquemaConsulta = z.object({
  // Regla 1: el texto, sin espacios sobrantes, debe estar vacío (= todas)
  // o tener al menos 2 caracteres.
  busqueda: z
    .string()
    .trim()
    .refine((texto) => texto.length === 0 || texto.length >= 2, {
      message: 'Escribe al menos 2 caracteres o deja el campo vacío para ver todas.',
    }),
  // Regla 2: el valor elegido debe ser una de las opciones admitidas.
  escenario: z.enum(ESCENARIOS, {
    message: 'Elige un tipo de consulta válido.',
  }),
});

/** Datos ya validados (texto sin espacios sobrantes). */
export type DatosConsulta = z.infer<typeof esquemaConsulta>;
