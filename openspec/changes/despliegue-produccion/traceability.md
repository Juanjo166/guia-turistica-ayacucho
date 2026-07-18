# Trazabilidad: despliegue a producción

| Requisito | Implementación o procedimiento | Verificación actual | Estado |
|---|---|---|---|
| `RQ-DEP-01` | `vercel.json`, `package.json`, rewrite SPA | `tests/deploymentConfiguration.test.js`, build local | Preparado; publicación pendiente |
| `RQ-DEP-02` | `.env.example`, `docs/deployment-production.md` | Prueba de configuración y revisión de bundle | Preparado; variables Vercel pendientes |
| `RQ-DEP-03` | Runbook de dominio/Auth/CORS | Checklist y evidencia productiva | Procedimiento preparado; cambio remoto pendiente |
| `RQ-DEP-04` | Smoke `SMOKE-PROD-09/10` y runbook | Playwright contra URL canónica | Preparado; ejecución pendiente |
| `RQ-DEP-05` | Smoke de sesión/restauración/cierre | Playwright con cuentas técnicas A/B | Preparado; ejecución pendiente |
| `RQ-DEP-06` | Smoke de favoritos, reseñas, itinerarios, mapa y recomendador | Playwright serial con limpieza acotada | Preparado; ejecución pendiente |
| `RQ-DEP-07` | `playwright.production.config.js`, `tests/production/*` | `npm run test:smoke:production` | Suite preparada; ejecución posdespliegue pendiente |
| `RQ-DEP-08` | `docs/production-deployment-evidence.md` | Revisión de campos obligatorios | Plantilla preparada; evidencia real pendiente |
| `RQ-DEP-09` | Sección rollback del runbook | Ensayo/promoción de versión estable | Procedimiento preparado; ensayo pendiente |
| `RNF-DEP-01` | Guardas HTTPS, placeholders, artefactos sensibles desactivados | Prueba local y revisión de secretos | Verificable localmente |
| `RNF-DEP-02` | `npm ci`, Node engines, configuración versionable | `npm run quality`, `npm run build` | Verificable localmente |
| `RNF-DEP-03` | runId, dos cuentas técnicas y limpieza por UI | Smoke serial sin privilegios | Preparado; ejecución pendiente |

Una tarea remota permanece pendiente mientras no exista una URL canónica y evidencia saneada. “Preparado” no equivale a “verificado en producción”.
