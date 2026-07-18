# Evidencia de preparación local

**Fecha local**: 2026-07-18  
**Alcance**: preparación para Vercel; sin deployment ni cambios remotos

## Resultados

| Control | Resultado | Resumen saneado |
|---|---|---|
| Descubrimiento smoke productivo | PASS | Playwright descubre 5 escenarios que cubren `SMOKE-PROD-01` a `SMOKE-PROD-10`; no se ejecutaron contra una URL. |
| Pruebas declarativas de deployment | PASS | 4 pruebas verifican Vercel, SPA, entorno, runbook y rollback. |
| Trazabilidad de calidad | PASS | 11 requisitos, 44 archivos y 6 suites de aceptación. |
| `npm test` | PASS | 39 archivos, 181 pruebas. |
| Integración Vitest | PASS | 14 archivos, 66 pruebas. |
| Integración Supabase remota | BLOCKED | Faltan las cuatro variables seguras de las cuentas técnicas A/B en el proceso. No se omitió ni se marcó como aprobada. |
| E2E local Chromium | PASS | 4 recorridos. |
| Cobertura | PASS | 81.92% statements, 75.40% branches, 89.95% functions, 85.69% lines. |
| Lint | PASS | Sin diagnósticos. |
| Build | PASS | Vite 8.1.2, 145 módulos; salida `dist`. Aviso no bloqueante por chunk principal mayor a 500 kB. |
| Revisión de bundle | PASS | Sin coincidencias de `service_role`, secretos de IA, cuentas técnicas o llamadas a `api.groq.com`. |

## Puerta final

`npm run quality` **NO está aprobado**: se detuvo en la integración remota al no encontrar `SUPABASE_TEST_USER_A_EMAIL`, `SUPABASE_TEST_USER_A_PASSWORD`, `SUPABASE_TEST_USER_B_EMAIL` y `SUPABASE_TEST_USER_B_PASSWORD` en el entorno del proceso. Los valores no se guardan en este documento ni en `.env.example`.

Para completar la puerta, inyectar esas variables desde un gestor seguro o desde la sesión local y volver a ejecutar `npm run quality`. No se requiere cambiar el código ni debilitar la integración.
