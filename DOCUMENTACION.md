# Panel de Sostenibilidad Escolar — INEM Verde

Documentación de uso y aspectos técnicos del dashboard de indicadores ambientales del INEM.

## Enlaces clave

| Recurso | URL | Notas |
|---|---|---|
| App en producción (Vercel) | https://dashboard-ashy-mu-62.vercel.app/ | Deploy automático desde el repo de GitHub |
| Repositorio (GitHub) | https://github.com/praepgireinem-tech/dashboard | Remote `deploy` en este checkout local |
| Formulario de captura de datos (Google Forms) | https://forms.gle/W51X5Wnj2zsT1U5a6 | Lo llenan las personas responsables de cada indicador mes a mes |
| Endpoint de lectura (Google Apps Script) | https://script.googleusercontent.com/macros/echo?user_content_key=AUkAhnRN2CAy4kEcurwxFZJmmIfvmkAKa6q-wIgNt5uHXFQTesm6HOKOUpGV3ui_v2BUUNOPAhDdrqOTl1DCdL3k_5Ln1Y5lE-W0SVIvPmONpyk6-nPtOdF5GW6aCP-AI65lgQxJ4ToR64exlKBB2nqT3WftRzUDAyGVULjCEBQR8LIEHcT8rgQGPffF6PLgQl55vrPH3vHnTcZcqU4_C5H97OJJPWGaKRndBvQIl75trkcVKvqowSujItw6zjW_8XdZ0eaOczIeqeH69IUp3T1g3z4eSRPIcw&lib=MLoVPL3zK8Npcd1uT73nqqOEv5B5fQz8- | Contenido publicado del Apps Script; usado por el dashboard para leer los datos ya normalizados |

> Nota: el repo local también tiene configurado un remote `origin` distinto (`https://github.com/magicjuandi/INEMFrontEnd.git`). El que está enlazado a Vercel y es el "oficial" del panel es `deploy` → `praepgireinem-tech/dashboard`.

## ¿Qué es esto?

Un dashboard interno (Next.js + MUI) que muestra indicadores ambientales mensuales del colegio:

- **Energía** (`/energia`) — consumo en kWh y costo.
- **Agua** (`/agua`) — consumo en m³ y costo.
- **Residuos** (`/residuos`) — orgánicos, aprovechables/no aprovechables, papel/cartón, papel de oficina, periódico, botellas y tapas plásticas.
- **Biodiversidad** (`/biodiversidad`) — área de zonas verdes, árboles sembrados, jornadas de limpieza, y CO₂ capturado estimado (22 kg CO₂/árbol/año).
- **Gestión PRAE** (`/prae`) — actividades ejecutadas, estudiantes participantes, simulacros.
- **Resumen General** (`/`) — KPIs consolidados + tendencias de todos los anteriores.

## Flujo de datos (de punta a punta)

```
Responsable llena el Google Form
        │
        ▼
Google Sheet (respuestas del form)
        │
        ▼
Google Apps Script (vinculado a la hoja, publicado como Web App)
        │
        ├── GET  (READ_URL)  → el dashboard lee y normaliza los registros
        └── POST (SCRIPT_URL /exec) → submitRecord() puede escribir un registro adicional
        │
        ▼
src/services/googleScript.ts
        │
        ▼
src/hooks/useEnvironmentalData.ts (fetch client-side, arma series por mes)
        │
        ▼
Vistas (dashboard / energia / agua / residuos / biodiversidad / prae)
```

Puntos clave:

- **Toda la carga de datos ocurre en el cliente** (`'use client'` + `useEffect` en `useEnvironmentalData.ts`), no hay Server Components haciendo el fetch ni caché en servidor. Cada visita hace un round-trip a Google Apps Script.
- Las URLs del Script (lectura y escritura) están **hardcodeadas** en [`src/services/googleScript.ts`](src/services/googleScript.ts), no vienen de variables de entorno. Si el Apps Script se vuelve a publicar (nueva versión/nuevo deployment), esas dos constantes (`SCRIPT_URL`, `READ_URL`) hay que actualizarlas ahí.
- El Apps Script puede devolver filas en dos formatos: "planas" (`energia_kwh`, `residuos_organicos_kg`, etc., tal como vienen de la hoja) o ya en la forma `EnvironmentalMonthlyRecord`. `mapFlatRow` / `normalizeRecord` en `googleScript.ts` se encargan de traducir el formato plano al modelo tipado que usa el resto de la app.
- Si falta `año`/`mes` en la fila, se intenta derivar de `fecha` o `marca_temporal` (timestamp del form); si tampoco hay eso, se usa la fecha actual — puede generar datos "del mes en curso" mal ubicados si la hoja tiene columnas inconsistentes.
- Valores nulos/ausentes se normalizan a `null` (no a `0`) en el modelo de datos, pero **al graficar** (`buildChartData` en el hook) se convierten a `0` — o sea que "sin dato" y "cero real" se ven igual en las gráficas.

## Cómo actualizar / agregar datos

1. Cada mes, la persona responsable llena el [Google Form](https://forms.gle/W51X5Wnj2zsT1U5a6) con los valores del indicador correspondiente.
2. La respuesta cae en la Google Sheet vinculada al formulario.
3. El Apps Script (vinculado a esa hoja) expone los datos ya transformados en el endpoint de lectura de arriba.
4. El dashboard los recoge automáticamente en el siguiente refresh de página — no hace falta redeploy ni build nuevo para que aparezcan datos nuevos.

Si necesitas ver/depurar la respuesta cruda del Script, abre el `READ_URL` directamente en el navegador (devuelve JSON).

## Stack técnico

- **Next.js 14** (App Router) + **React 18** + **TypeScript**.
- **MUI 5** (Material UI) como sistema de componentes, con Emotion.
- **ApexCharts** (`react-apexcharts`) para las gráficas.
- **Tailwind CSS** (utilidades puntuales, conviviendo con MUI/Emotion).
- Basado en la plantilla comercial **Materio MUI Next.js Admin Template** (de ThemeSelection) — de ahí vienen `@core`, `@layouts`, `@menu` y buena parte de `README.md`/`CHANGELOG.md` genéricos en la raíz del monorepo (`c:/Sostenibilidad/front`). Todo lo específico de este proyecto (indicadores, vistas, integración con Google) vive bajo `typescript-version/`, que es la carpeta que realmente se despliega.
- Gestor de paquetes: **pnpm** (fijado a `pnpm@11.2.2` vía `packageManager` en `package.json` — es un requisito para que el build en Vercel resuelva bien las dependencias).

### Scripts disponibles (`package.json`)

```bash
pnpm install     # instala dependencias (postinstall corre build:icons)
pnpm dev         # servidor de desarrollo (http://localhost:3000)
pnpm build       # build:icons + next build
pnpm start       # sirve el build de producción
pnpm lint        # eslint
pnpm lint:fix
pnpm format      # prettier sobre src/**/*.{js,jsx,ts,tsx}
```

`build:icons` genera el CSS de iconify (`src/assets/iconify-icons/bundle-icons-css.ts`) **antes** del build de Next — es necesario porque Vercel no genera ese CSS por sí solo (ver commit `b534512`). Si ves íconos rotos en producción, sospecha primero de este paso.

### Variables de entorno (`.env.example`)

```
BASEPATH=
NEXT_PUBLIC_APP_URL=http://localhost:3000${BASEPATH}
NEXT_PUBLIC_DOCS_URL=...
NEXT_PUBLIC_PRO_URL=...
NEXT_PUBLIC_REPO_NAME=...
```

Estas variables son remanentes de la plantilla base (URLs de demo/docs de ThemeSelection) y **no** controlan la integración con Google Apps Script — esa integración usa las constantes hardcodeadas mencionadas arriba. `BASEPATH` sí es real si el dashboard se llegara a servir bajo un subpath.

### Cosas a tener en cuenta al tocar el código

- **El build ignora errores de TypeScript y ESLint** (`next.config.mjs`: `typescript.ignoreBuildErrors: true`, `eslint.ignoreDuringBuilds: true`). Esto se hizo para no bloquear los deploys en Vercel (commit `db4118d`), pero significa que un error de tipos **no va a fallar el deploy** — hay que correr `pnpm lint` / revisar tipos localmente antes de confiar en que "compiló" implica "está bien".
- **El login/registro es solo de interfaz**, no hay autenticación real conectada: `Login.tsx` hace `router.push('/')` directo al enviar el formulario, sin validar credenciales contra ningún backend. No asumas que el panel tiene control de acceso.
- El dashboard **no tiene backend propio**: no hay API routes de Next.js consumiendo una base de datos; todo el estado viene de Google Sheets vía Apps Script. Cualquier lógica de agregación/validación de datos vive o en el Apps Script (fuera de este repo) o en el cliente (`useEnvironmentalData.ts`, cada vista).
- Si se necesita un nuevo indicador o cambiar un cálculo (p. ej. el factor de CO₂ por árbol, actualmente `22 kg CO₂/año` hardcodeado en `src/views/biodiversidad/index.tsx`), probablemente haya que tocar tanto el Apps Script/columnas de la hoja como el mapeo en `googleScript.ts` y el tipo `EnvironmentalMonthlyRecord`.

## Estructura relevante del proyecto

```
typescript-version/
├─ src/
│  ├─ app/(dashboard)/         # rutas: /, /energia, /agua, /residuos, /biodiversidad, /prae
│  ├─ views/                   # UI de cada sección + subcomponentes de gráficas del dashboard
│  ├─ hooks/useEnvironmentalData.ts   # fetch + armado de series mensuales para gráficas
│  ├─ services/googleScript.ts       # integración con Google Apps Script (lectura/escritura)
│  ├─ types/environmental.ts         # modelo de datos (EnvironmentalMonthlyRecord, etc.)
│  ├─ components/layout/vertical/VerticalMenu.tsx  # menú lateral (secciones y rutas)
│  └─ @core, @layouts, @menu   # infraestructura de la plantilla Materio (no tocar salvo necesidad real)
```

## Despliegue

- Vercel está conectado al repo de GitHub (`praepgireinem-tech/dashboard`, rama `main`/`master`) — cada push dispara un build/deploy automático.
- No hay variables de entorno secretas que configurar en Vercel para que la integración con Google funcione (las URLs están en el código), pero si se rota el Apps Script hay que actualizar `SCRIPT_URL`/`READ_URL` en `googleScript.ts` y volver a desplegar.
- `pnpm-lock.yaml` + `packageManager: pnpm@11.2.2` deben mantenerse consistentes; cambiar de gestor de paquetes sin actualizar esto puede romper el build en Vercel.
