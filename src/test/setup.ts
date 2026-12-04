import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Desmonta lo renderizado y limpia el almacenamiento entre pruebas.
afterEach(() => {
  cleanup();
  localStorage.clear();
});
