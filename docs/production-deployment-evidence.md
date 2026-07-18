# Evidencia de despliegue productivo

> Evidencia parcial. No incluir claves, contraseñas, JWT, cabeceras `Authorization`, cuerpos de chat ni datos personales.

## Identificación

| Campo | Valor |
|---|---|
| Fecha/hora UTC | 2026-07-18T06:46:04Z |
| Responsable | PENDIENTE |
| Revisión candidata | `39f2b53f4f67b398e28025e31fbeb78d7d4545c3`; los assets con hash coinciden con el build local |
| Versión de Node | `v24.11.1` |
| Navegador smoke | Chromium `Desktop Chrome`, Playwright 1.61.1 |
| Vercel deployment ID/URL inmutable | PENDIENTE; el CLI local no pudo consultar metadatos por token inválido |
| URL canónica HTTPS | `https://guia-turistica-ayacucho.vercel.app` |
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
| Build Vercel | PASS | URL responde `200 OK`, servidor Vercel; assets `/assets/index-C7PHl5eg.js` y `/assets/index-SzSi933G.css` coinciden con `dist` |
| Revisión de bundle | PENDIENTE | PENDIENTE |

## Smoke tests

| ID | Resultado | Evidencia/incidencia saneada |
|---|---|---|
| `SMOKE-PROD-01` catálogo | PASS | Catálogo, búsqueda y apertura de detalle aprobados; cancelaciones esperables por cambio de ruta ya no se clasifican como fallos de red |
| `SMOKE-PROD-02` rutas SPA | PASS | Global setup y navegación directa confirmaron HTML SPA en `/`, `/chat`, `/mapa`, `/recomendador`, `/cuenta`, `/favoritos` y `/mis-viajes` |
| `SMOKE-PROD-03` autenticación | PASS | Restricción de visitante, acceso con cuenta técnica, restauración tras recarga y cierre de sesión aprobados |
| `SMOKE-PROD-04` favoritos | PASS | Alta, aislamiento entre usuarios y retiro del favorito técnico aprobados |
| `SMOKE-PROD-05` reseñas | PASS | Creación, edición, aislamiento y eliminación de la reseña identificada por `runId` aprobados |
| `SMOKE-PROD-06` itinerarios | PASS | Creación, aislamiento y eliminación del itinerario identificado por `runId` aprobados |
| `SMOKE-PROD-07` mapa | PASS | Marcador y atribución OpenStreetMap visibles |
| `SMOKE-PROD-08` recomendador | PASS | Opciones seleccionadas mediante labels estables centrados en pantalla y recomendaciones generadas |
| `SMOKE-PROD-09` chat IA | PASS | Respuesta satisfactoria desde `chat-turistico-ia` mediante Supabase |
| `SMOKE-PROD-10` seguridad del chat | PASS | Una llamada a Edge Function y cero llamadas directas a `api.groq.com` |

## Cierre

- Limpieza del `runId`: PASS en la ejecución final; reseña e itinerario técnicos eliminados y favorito del recorrido retirado.
- Incidencias abiertas: ninguna en la ejecución final de 5 escenarios; 5 PASS en Chromium.
- Decisión (`ACEPTADO`/`ROLLBACK`): `ACEPTADO`.
- Versión finalmente servida: revisión candidata `39f2b53f4f67b398e28025e31fbeb78d7d4545c3`, verificada por coincidencia de assets.
- Responsable y fecha del cierre: PENDIENTE.
