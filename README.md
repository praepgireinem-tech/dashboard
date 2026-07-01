# INEM Verde — Panel de Sostenibilidad Escolar

Dashboard (Next.js 14 + MUI 5) con los indicadores ambientales mensuales del colegio: energía, agua, residuos, biodiversidad y gestión PRAE. Los datos se capturan por Google Forms y llegan al panel vía Google Apps Script.

## Enlaces

| Recurso | URL |
|---|---|
| App en producción | https://dashboard-ashy-mu-62.vercel.app/ |
| Repositorio (GitHub) | https://github.com/praepgireinem-tech/dashboard |
| Formulario de captura de datos | https://forms.gle/W51X5Wnj2zsT1U5a6 |
| Endpoint de lectura (Google Apps Script) | https://script.googleusercontent.com/macros/echo?user_content_key=AUkAhnRN2CAy4kEcurwxFZJmmIfvmkAKa6q-wIgNt5uHXFQTesm6HOKOUpGV3ui_v2BUUNOPAhDdrqOTl1DCdL3k_5Ln1Y5lE-W0SVIvPmONpyk6-nPtOdF5GW6aCP-AI65lgQxJ4ToR64exlKBB2nqT3WftRzUDAyGVULjCEBQR8LIEHcT8rgQGPffF6PLgQl55vrPH3vHnTcZcqU4_C5H97OJJPWGaKRndBvQIl75trkcVKvqowSujItw6zjW_8XdZ0eaOczIeqeH69IUp3T1g3z4eSRPIcw&lib=MLoVPL3zK8Npcd1uT73nqqOEv5B5fQz8- |

> Documentación técnica completa (flujo de datos, aspectos a tener en cuenta, estructura del proyecto): ver [`DOCUMENTACION.md`](DOCUMENTACION.md).

## Secciones del panel

- **Resumen general** (`/`) — KPIs consolidados y tendencias.
- **Energía** (`/energia`) — consumo en kWh y costo.
- **Agua** (`/agua`) — consumo en m³ y costo.
- **Residuos** (`/residuos`) — orgánicos, aprovechables/no aprovechables, papel/cartón, plásticos.
- **Biodiversidad** (`/biodiversidad`) — zonas verdes, árboles sembrados (con mapa por ubicación), jornadas de limpieza, CO₂ capturado estimado.
- **Gestión PRAE** (`/prae`) — actividades ejecutadas, estudiantes participantes, simulacros.

## Cómo correr en local

Requiere Node.js y `pnpm` (fijado a `pnpm@11.2.2`, ver `packageManager` en `package.json`).

```bash
pnpm install     # instala dependencias
pnpm dev         # http://localhost:3000
```

Otros scripts: `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm format`.

## Stack técnico

- Next.js 14 (App Router) + React 18 + TypeScript
- MUI 5 (Material UI) + Emotion, Tailwind CSS para utilidades puntuales
- ApexCharts para gráficas, Leaflet/react-leaflet para el mapa de biodiversidad
- Datos: Google Forms → Google Sheets → Google Apps Script (lectura/escritura) → `src/services/googleScript.ts`
- Basado en la plantilla [Materio MUI Next.js Admin Template](https://github.com/themeselection/materio-mui-nextjs-admin-template-free) (MIT) de ThemeSelection

## Despliegue

Vercel está conectado a este repositorio (`main`/`master`); cada push dispara un build y deploy automático. Ver [`DOCUMENTACION.md`](DOCUMENTACION.md) para detalles de build (`build:icons`), variables de entorno y notas de despliegue.
