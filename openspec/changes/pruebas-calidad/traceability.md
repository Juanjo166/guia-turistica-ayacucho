# Matriz de trazabilidad: Pruebas y Calidad

| Requisito | Riesgo | Nivel | Archivo o comando | Estado | Evidencia |
|---|---|---|---|---|---|
| `RQ-CAL-01` | Regresión en lógica y contratos | Unitario | `tests/*.test.js`, `npm run test:unit` | Verificado | Reporte Vitest |
| `RQ-CAL-02` | UI incorrecta o inaccesible | Componente | `tests/components/*.test.jsx` | Verificado | RTL + user-event |
| `RQ-CAL-03` | Esquema, RLS o frontera Supabase incorrecta | Integración | `tests/liveSupabaseQuality.mjs`, SQL y `npm run test:integration` | Verificado | 66 pruebas y ejecución remota con dos usuarios, RLS, Storage, RPC y Edge Function |
| `RQ-CAL-04` | Recorrido real roto | E2E | `tests/e2e/quality-modules.spec.js` | Verificado | Reporte Playwright Chromium |
| `RQ-CAL-05` | Módulo funcional sin validar | Mixto | Suites listadas por dominio abajo | Verificado | Vitest, RTL, Supabase remoto y Playwright cubren los nueve dominios |
| `RQ-CAL-06` | Código crítico sin ejercitar | Cobertura | `vitest.config.js`, `npm run test:coverage` | Verificado | `coverage/index.html` y LCOV |
| `RQ-CAL-07` | Defecto estático o build inválido | Calidad | `npm run lint`, `npm run build`, `npm run quality` | Verificado | `quality` completo finaliza correctamente, incluidos Supabase remoto y Playwright |
| `RQ-CAL-08` | Requisito sin evidencia | Trazabilidad | `scripts/verify-traceability.mjs` | Verificado | Validador bidireccional |
| `RNF-CAL-01` | Suite inestable o lenta | Configuración | Configuraciones Vitest/Playwright y comandos separados | Verificado | Sin reintentos locales; límites explícitos |
| `RNF-CAL-02` | Fuga de secretos o datos | Seguridad | Guardas Supabase, mocks E2E y revisión de artefactos | Verificado | Escaneo final de reportes |
| `RNF-CAL-03` | Pruebas difíciles de mantener | Convenciones | `docs/testing.md`, setup y fixtures compartidos | Verificado | Diagnóstico por requisito |

## Cobertura por dominio

| Dominio | Unitario/contrato | Componente | Integración Supabase | E2E |
|---|---|---|---|---|
| Catálogo | `mapCoordinates`, `mapIntegration` | `catalog-components` | lectura de `destinations` | búsqueda y detalle |
| Autenticación | `authValidation`, `authState` | `forms-components` | alta, sesión y perfiles RLS | diálogo y rutas privadas |
| Favoritos | `favoriteService`, `favoritesState` | aviso/control en catálogo | alta y RLS cruzada | solicitud de acceso |
| Reseñas | `reviewValidation`, `reviewsState` | `ReviewForm` | CRUD y propiedad | detalle y sección |
| Planificador | `tripService`, `tripState` | contratos del editor | planes, RPC y RLS | ruta privada |
| Mapa | coordenadas, popup y migración | contrato cartográfico | coordenadas reales | mapa y atribución |
| Panel | validación, servicio y migración | controles de autenticación/perfil | perfiles y Storage | ruta privada |
| Recomendador | motor, proveedor y preferencias | contratos de formulario/resultados | preferencias y RLS | recorrido público |
| Chat IA | utilidades, servicio y Edge Core | `ChatComposer`, `ChatStatus` | Edge Function real | Edge simulada y ausencia de Groq directo |
