# Pulso Abierto

Aplicación web que consulta el precio actual de **Bitcoin, Ethereum y Solana** en dólares (USD) mediante la API pública de [CoinGecko](https://www.coingecko.com/en/api). Permite filtrar por nombre o símbolo, ver el detalle de cada criptomoneda y marcar favoritas, que se conservan al recargar la página.

- **Aplicación publicada:** https://pulso-abierto-orpin.vercel.app
- **Repositorio:** https://github.com/mary21-dev/pulso-abierto

## Tecnologías principales

React 19 · TypeScript · Vite · React Router · Zustand (estado global y persistencia en `localStorage`) · Zod (validación del formulario) · Vitest + Testing Library · oxlint · Vercel

## Requisitos

Node.js 20.19 o superior (incluye npm).

## Comandos

```bash
npm install        # instalar las dependencias
npm run dev        # ejecutar en desarrollo → http://localhost:5173
npm run test       # ejecutar las pruebas automatizadas (Vitest)
npm run lint       # análisis estático
npm run build      # comprobar tipos y generar el build en dist/
npm run preview    # servir el build → http://localhost:4173
```

## Variables de entorno

El proyecto **no utiliza variables de entorno**: la API de CoinGecko es pública y no requiere clave.

## Rutas

| Ruta | Página |
|---|---|
| `/` | Consulta y resultados |
| `/criptomonedas/:id` | Detalle (`bitcoin`, `ethereum` o `solana`) |
| `*` | Página no encontrada (404) |

`vercel.json` redirige cualquier ruta a `index.html` para que `/criptomonedas/:id` pueda abrirse o recargarse directamente en producción (la aplicación es una SPA y esas rutas las resuelve React Router en el navegador).

## Estructura

```
src/
├── store/favoritosStore.ts   Zustand: favoritos (persistidos)
├── services/coingecko.ts     Único archivo que conoce la URL de la API
├── hooks/useMonedas.ts       Coordinación de la consulta
├── types/moneda.ts           Tipos, ids y etiquetas de escenarios
├── schemas/consulta.ts       Validación con Zod
├── components/               Formulario, estado, lista, tarjeta y botón de favorito
├── pages/                    Consulta, detalle y 404
└── test/                     Configuración y datos de las pruebas
```

## Mejora de mantenibilidad

- **Problema identificado:** las cuatro opciones del selector «Tipo de consulta» estaban escritas a mano en `FormularioConsulta.tsx`, duplicando la lista `ESCENARIOS` de `types/moneda.ts` y el `z.enum` del esquema. Agregar o renombrar un escenario obligaba a editar varios archivos sin que el compilador avisara si alguno quedaba desactualizado.
- **Cambio realizado:** se agregó `ETIQUETAS_ESCENARIO: Record<Escenario, string>` en `types/moneda.ts` y el selector se genera con `ESCENARIOS.map(...)`. Al ser un `Record` exhaustivo, TypeScript exige una etiqueta por cada escenario. Es el único cambio de código de la actividad; no altera el comportamiento.
- **Cómo se comprobó que no hay regresiones:** se escribieron tres pruebas del formulario (`FormularioConsulta.test.tsx`: opciones y textos, validación y envío) y se ejecutaron **antes** del cambio (3/3 aprobadas) y **después** (3/3 y 18/18 en total); `npm run build` compila sin errores; y se repitió el recorrido completo en `npm run preview`.

Además, para publicar se ajustaron `lang="es"` y el `<title>` de `index.html` (antes `en` y el nombre del proyecto), y se agregó `vercel.json`.

## Verificación final

| Elemento | Resultado |
|---|---|
| Pruebas ejecutadas | `npm run test` → 6 archivos, **18 pruebas aprobadas** |
| Análisis estático | `npm run lint` → 0 errores (2 advertencias de `set-state-in-effect` en `useMonedas.ts`, ya existentes) |
| Build generado correctamente | `npm run build` → sin errores (207 módulos transformados) |
| Preview comprobado | `npm run preview`: carga, consulta, detalle, favoritos, recarga, formulario, vista móvil y escritorio, sin errores en consola |
| Despliegue realizado | Producción en Vercel (https://pulso-abierto-orpin.vercel.app), verificada: carga, consulta real a la API, detalle, recarga directa de `/criptomonedas/solana`, favoritos persistentes y sin errores en consola |
| Fecha de verificación | Pruebas, build y preview: 3 de diciembre de 2026 · Despliegue: 3 de diciembre de 2026 |

---

Marysabel Guzmán · Programación Web · Actividad 4

## Dificultades en el despliegue

La parte que más trabajo me costó fue conectar GitHub con Vercel. Mi cuenta de Vercel estaba asociada a un usuario de GitHub distinto al que contenía el repositorio, por lo que Vercel no podía acceder al código (error `repo_no_access`). Además tuve problemas de autenticación al subir el repositorio desde la terminal de Windows (credenciales guardadas de otra cuenta y errores 403).

Para resolverlo, subí el código a GitHub (https://github.com/mary21-dev/pulso-abierto) y publiqué la aplicación en Vercel mediante su CLI. El resultado es una aplicación en producción (https://pulso-abierto-orpin.vercel.app), verificada con una consulta real a la API, navegación al detalle y recarga directa de rutas.

Aprendí que la cuenta de GitHub conectada a Vercel debe coincidir con la dueña del repositorio, y que `vercel.json` con una regla de reescritura es necesario para que las rutas de una SPA funcionen al recargar.
