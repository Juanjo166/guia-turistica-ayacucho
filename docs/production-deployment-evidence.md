# Evidencia de despliegue productivo

> Plantilla pendiente. No incluir claves, contraseñas, JWT, cabeceras `Authorization`, cuerpos de chat ni datos personales.

## Identificación

| Campo | Valor |
|---|---|
| Fecha/hora UTC | PENDIENTE |
| Responsable | PENDIENTE |
| Revisión candidata | PENDIENTE |
| Versión de Node | PENDIENTE |
| Vercel deployment ID/URL inmutable | PENDIENTE |
| URL canónica HTTPS | PENDIENTE |
| Deployment estable para rollback | PENDIENTE |
| Versión estable/candidata de `chat-turistico-ia` | PENDIENTE |

## Configuración saneada

- [ ] `VITE_SUPABASE_URL` existe en Production y apunta al proyecto previsto; valor omitido.
- [ ] `VITE_SUPABASE_ANON_KEY` es pública; valor omitido.
- [ ] No existen secretos privados con prefijo `VITE_`.
- [ ] Site URL y redirects de Auth contienen únicamente destinos autorizados.
- [ ] `CHAT_ALLOWED_ORIGINS` contiene el origen canónico exacto; lista completa omitida.
- [ ] Preview está aislado o su falta de acceso productivo está documentada.

## Build

| Control | Resultado | Referencia saneada |
|---|---|---|
| `npm run quality` | PENDIENTE | PENDIENTE |
| `npm run build` local | PENDIENTE | PENDIENTE |
| Build Vercel | PENDIENTE | PENDIENTE |
| Revisión de bundle | PENDIENTE | PENDIENTE |

## Smoke tests

| ID | Resultado | Evidencia/incidencia saneada |
|---|---|---|
| `SMOKE-PROD-01` catálogo | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-02` rutas SPA | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-03` autenticación | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-04` favoritos | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-05` reseñas | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-06` itinerarios | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-07` mapa | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-08` recomendador | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-09` chat IA | PENDIENTE | PENDIENTE |
| `SMOKE-PROD-10` seguridad del chat | PENDIENTE | PENDIENTE |

## Cierre

- Limpieza del `runId`: PENDIENTE.
- Incidencias abiertas: PENDIENTE.
- Decisión (`ACEPTADO`/`ROLLBACK`): PENDIENTE.
- Versión finalmente servida: PENDIENTE.
- Responsable y fecha del cierre: PENDIENTE.
