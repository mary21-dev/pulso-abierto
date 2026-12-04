import type { Moneda } from '../types/moneda.ts';

/** Datos de prueba con la forma que usa la interfaz (nunca se consulta la API real). */
export const MONEDAS_PRUEBA: Moneda[] = [
  {
    id: 'bitcoin', nombre: 'Bitcoin', simbolo: 'BTC', imagen: 'https://ejemplo.test/logo.png', precioUSD: 64210.5,
    variacion24h: 1.23, capitalizacion: 1.27e12, ultimaActualizacion: '2026-12-03T12:00:00Z',
  },
  {
    id: 'ethereum', nombre: 'Ethereum', simbolo: 'ETH', imagen: 'https://ejemplo.test/logo.png', precioUSD: 3120.75,
    variacion24h: -0.84, capitalizacion: 3.75e11, ultimaActualizacion: '2026-12-03T12:00:00Z',
  },
  {
    id: 'solana', nombre: 'Solana', simbolo: 'SOL', imagen: 'https://ejemplo.test/logo.png', precioUSD: 142.3,
    variacion24h: 2.51, capitalizacion: 6.5e10, ultimaActualizacion: '2026-12-03T12:00:00Z',
  },
];
