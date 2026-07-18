# Despliegue de producción en Vercel

Este runbook implementa la preparación del cambio OpenSpec `despliegue-produccion`. No constituye autorización para desplegar. La publicación, los cambios remotos de Supabase y la aceptación de la URL requieren una ventana de despliegue y evidencia real.

## 1. Controles previos

1. Usar una revisión candidata identificable y registrar el deployment estable anterior.
2. Ejecutar `npm ci`, `npm run quality` y `npm run build` con una versión de Node compatible con `^20.19.0 || >=22.12.0`.
3. Revisar `dist` sin copiar su contenido a un sistema público. El bundle no debe contener `service_role`, `AI_API_KEY`, contraseñas ni llamadas a `api.groq.com`.
4. Confirmar por separado que migraciones, RLS, Storage, RPC y `chat-turistico-ia` corresponden al proyecto productivo previsto.
5. Preparar dos cuentas técnicas confirmadas, sin datos personales ni actividad que deba conservarse.

## 2. Configuración declarativa de Vercel

El archivo raíz `vercel.json` fija:

- framework `vite`;
- instalación reproducible mediante `npm ci`;
- build `npm run build`;
- salida estática `dist`;
- rewrite `/(.*)` a `/index.html` para deep links de la SPA.

Vercel comprueba primero los archivos estáticos existentes antes de aplicar los rewrites. Después de publicar deben abrirse directamente y recargarse `/chat`, `/mapa`, `/recomendador`, `/cuenta`, `/favoritos` y `/mis-viajes`.

## 3. Variables de entorno

Configurar en el entorno **Production** de Vercel únicamente:

| Variable | Clasificación | Validación |
|---|---|---|
| `VITE_SUPABASE_URL` | Pública | URL HTTPS del proyecto Supabase previsto. |
| `VITE_SUPABASE_ANON_KEY` | Pública | Clave `anon`/publishable; nunca `service_role`. |

Las variables `VITE_*` se incorporan durante el build: cualquier cambio requiere un nuevo deployment. No configurar en Vercel `AI_API_KEY`, `CHAT_RATE_LIMIT_SALT`, `service_role`, contraseñas ni tokens de usuarios. Preview no debe heredar acceso productivo salvo una decisión documentada; por defecto se usa un proyecto aislado o no se habilitan flujos remotos.

Los valores reales permanecen en Vercel/Supabase o en variables de sesión de un operador. `.env.example` contiene solo placeholders y `.env` no se comparte.

## 4. Dominio, Auth y CORS

Una vez conocida la URL canónica:

1. Normalizarla como origen: `https://dominio.example`, sin path, query, fragmento ni slash final.
2. Registrar el dominio en Supabase Auth como Site URL y añadir solo los redirects estrictamente necesarios.
3. Actualizar el secret `CHAT_ALLOWED_ORIGINS` de la Edge Function con orígenes exactos separados por comas.
4. Preservar únicamente orígenes productivos todavía autorizados. No usar `*`, coincidencias parciales, previews ni subdominios comodín.
5. No copiar el valor completo del secret a tickets, logs o evidencias. Registrar solo el dominio añadido y una huella o confirmación saneada.
6. Verificar preflight y POST desde el navegador productivo, además del rechazo de un origen ajeno. El navegador debe comunicarse con Supabase y nunca directamente con Groq.

Cambiar un secret no sustituye la validación de la Edge Function. Redesplegar `chat-turistico-ia` solo cuando lo requiera el procedimiento de Supabase o exista un cambio de código confirmado.

## 5. Smoke tests productivos

La suite separada `tests/production/production-smoke.spec.js` cubre `SMOKE-PROD-01` a `SMOKE-PROD-10`: catálogo, deep links SPA, autenticación, favoritos, reseñas, itinerarios, mapa, recomendador, chat y ausencia de llamadas directas a Groq.

Antes de ejecutarla, definir mediante el gestor seguro del runner o variables de la sesión:

```text
PRODUCTION_BASE_URL
SUPABASE_TEST_USER_A_EMAIL
SUPABASE_TEST_USER_A_PASSWORD
SUPABASE_TEST_USER_B_EMAIL
SUPABASE_TEST_USER_B_PASSWORD
```

Ejecutar después del deployment:

```bash
npm run test:smoke:production
```

Guardas de seguridad:

- la URL debe ser un origen HTTPS no local;
- las cuentas A y B son obligatorias y deben ser técnicas;
- la ejecución es serial para evitar colisiones;
- las mutaciones usan el prefijo `smoke-prod-<fecha>`;
- no se generan traces, videos ni screenshots con posibles tokens;
- no hay acceso `service_role` ni borrados amplios;
- ante fallo, usar el prefijo impreso por Playwright para una limpieza manual acotada antes de reintentar.

El reporte HTML local se crea en `playwright-report/production-smoke`. Debe sanearse antes de compartirlo y no debe publicarse como artefacto abierto.

## 6. Evidencia y aceptación

Completar `docs/production-deployment-evidence.md` sin valores completos de variables. La evidencia mínima relaciona:

- fecha UTC, responsable y revisión;
- ID/URL inmutable del deployment y URL canónica;
- estado del build y versión de Node;
- versión confirmada de la Edge Function;
- resultado por cada `SMOKE-PROD-*`;
- incidencias, limpieza, decisión y objetivo de rollback.

No aceptar el deployment si falla carga, autenticación, persistencia, aislamiento, CORS, Edge Function o si aparece un secreto. Las tareas remotas del OpenSpec solo se marcan después de conservar esa evidencia.

## 7. Rollback

### Criterios

Revertir ante indisponibilidad, deep links 404, proyecto Supabase incorrecto, Auth rota, pérdida de aislamiento, mutaciones no persistentes, CORS inseguro, fallo sostenido del chat o exposición de secretos.

### Frontend y variables públicas

1. Marcar el deployment candidato como no aceptado.
2. Promover en Vercel el último deployment estable registrado.
3. Si cambiaron variables `VITE_*`, restaurar su configuración estable y generar un nuevo deployment de la revisión estable.
4. Verificar `/`, Auth y chat en el dominio canónico.

### Edge Function y CORS

1. Restaurar la lista estable de `CHAT_ALLOWED_ORIGINS` sin eliminar otros orígenes vigentes.
2. Restaurar la versión estable identificada de `chat-turistico-ia` si cambió su código.
3. Repetir preflight, POST, rechazo de origen ajeno y smoke mínimo.

### Datos

Un rollback de frontend o función no modifica datos de usuarios, esquemas ni migraciones. Solo se limpian por operaciones normales los registros técnicos identificados por el `runId`. Cualquier reversión de esquema es un cambio independiente revisado.

## 8. Validación local de esta preparación

```bash
npm run quality
npm run build
```

Esta validación demuestra configuración, build y suites locales/remotas disponibles; no demuestra una URL pública, CORS productivo ni funcionamiento posterior al despliegue.
