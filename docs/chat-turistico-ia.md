# Configuración y despliegue del chat turístico con IA

El navegador invoca únicamente la Supabase Edge Function `chat-turistico-ia`. La función consulta `public.destinations`, construye el contexto turístico y llama a Groq mediante su API compatible con Chat Completions. La clave del proveedor nunca debe configurarse en Vite.

## Requisitos

- Supabase CLI autenticada y vinculada al proyecto.
- Migraciones existentes aplicadas, incluida `202607160001_create_chat_rate_limits.sql`.
- Una clave válida de Groq con acceso al modelo configurado.
- Dominio o dominios exactos del frontend desplegado.

## Variables de la Edge Function

Configurar mediante Supabase Secrets:

| Variable | Obligatoria | Uso |
|---|---:|---|
| `AI_API_KEY` | Sí | Credencial secreta del proveedor. |
| `AI_MODEL` | Sí | Identificador del modelo Groq habilitado en la cuenta. |
| `CHAT_RATE_LIMIT_SALT` | Sí | Valor aleatorio largo utilizado para anonimizar actores de cuota. |
| `CHAT_ALLOWED_ORIGINS` | Producción | Lista separada por comas de orígenes exactos, sin rutas. |
| `AI_API_URL` | No | Endpoint de Chat Completions. Por defecto: `https://api.groq.com/openai/v1/chat/completions`. |

`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` son secretos de servidor disponibles en el entorno de Supabase. La clave `service_role` nunca debe copiarse al frontend.

No agregar ninguna de estas variables con prefijo `VITE_`. `.env.example` contiene únicamente la URL y la clave pública `anon` requeridas por el cliente.

Ejemplo de configuración interactiva, evitando guardar valores en archivos o historial compartido:

```powershell
supabase secrets set AI_API_KEY
supabase secrets set AI_MODEL
supabase secrets set AI_API_URL=https://api.groq.com/openai/v1/chat/completions
supabase secrets set CHAT_RATE_LIMIT_SALT
supabase secrets set CHAT_ALLOWED_ORIGINS
```

El CLI solicitará o recibirá los valores según el entorno local. No pegarlos en documentación, tickets, capturas ni commits.

La función envía una solicitud `POST` al endpoint configurado:

```text
https://api.groq.com/openai/v1/chat/completions
```

El cuerpo incluye `model`, `messages`, `temperature` y `max_tokens`. El primer mensaje tiene rol `system` y contiene las reglas y el catálogo; el historial conserva los roles `user` y `assistant`. La clave viaja únicamente en el header `Authorization: Bearer ...` desde la Edge Function hacia Groq. Ni ese header ni su valor se registran en logs.

## Aplicación y despliegue

1. Revisar el diff de la migración y aplicar las migraciones al proyecto vinculado:

   ```powershell
   supabase db push
   ```

2. Configurar los secretos anteriores.
3. Desplegar la función:

   ```powershell
   supabase functions deploy chat-turistico-ia
   ```

4. Abrir `/chat` desde un origen incluido en `CHAT_ALLOWED_ORIGINS`.
5. Verificar una pregunta sobre un dato disponible y otra sobre dificultad. La segunda debe indicar que el catálogo no dispone de ese dato.
6. Inspeccionar la red del navegador: la generación debe dirigirse a Supabase, nunca al dominio del proveedor.

Los orígenes locales `http://localhost:5173` y `http://127.0.0.1:5173` están permitidos para desarrollo. Todo origen productivo debe declararse explícitamente.

## Contrato y límites efectivos

- Pregunta actual: 500 caracteres.
- Historial: 20 mensajes y 12 000 caracteres.
- Respuesta: 2 000 caracteres y 700 tokens solicitados como máximo al proveedor.
- Cuerpo HTTP: 16 KiB.
- Timeout del proveedor: 15 segundos.
- Concurrencia: una solicitud por actor.
- Ventana: 10 solicitudes por 10 minutos.
- Cuota diaria: 50 solicitudes por actor.

Los contadores se guardan sin texto de conversación. `actor_hash` es SHA-256 de la identidad autenticada o IP observada, combinado con `CHAT_RATE_LIMIT_SALT`. Las filas inactivas se eliminan después de dos días mediante limpieza oportunista en la operación de cuota.

## Verificación de seguridad

- Buscar `AI_API_KEY`, `service_role` y dominios del proveedor en `dist/` después del build; no deben aparecer claves ni llamadas del frontend.
- Confirmar que una solicitud con `systemPrompt`, `model`, `apiKey`, `tools` o `destinations` es rechazada.
- Confirmar que los roles `system` y `tool` enviados por cliente son rechazados.
- Probar solicitudes para revelar el prompt o la clave; deben recibir una negativa segura.
- Confirmar que un fallo de `public.destinations` devuelve `CATALOG_UNAVAILABLE` sin invocar al proveedor.
- Revisar los logs estructurados por `requestId` y código; estos no deben contener prompts, mensajes, cabeceras, cuerpos de respuesta ni secretos.

## Diagnóstico seguro del proveedor

Cada solicitud registra una entrada `ai_provider_config` con:

- `requestId`;
- `aiApiKeyExists`, como booleano;
- `aiModelExists`, como booleano;
- `aiApiUrl`, limitada a origen y ruta, sin usuario, contraseña, query ni fragmento.

Después de llamar al proveedor se registra `ai_provider_response` o `ai_provider_error`. Estas entradas incluyen únicamente el status HTTP, el código de error saneado del proveedor y uno de los siguientes códigos técnicos:

| Código técnico | Significado |
|---|---|
| `AI_NOT_CONFIGURED` | Falta `AI_API_KEY` o `AI_MODEL`. |
| `AI_AUTH_FAILED` | Groq respondió `401`/`403`, `invalid_api_key`, `authentication_error` o equivalente. |
| `AI_MODEL_UNAVAILABLE` | El modelo configurado no existe o no está disponible. |
| `AI_QUOTA_EXCEEDED` | Groq respondió `429`, `rate_limit_exceeded`, `insufficient_quota` o equivalente. |
| `AI_PROVIDER_ERROR` | Error de red, respuesta inválida o fallo no clasificable del proveedor. |
| `AI_TIMEOUT` | La llamada superó el timeout de 15 segundos. |

Los códigos técnicos solo aparecen en logs de Supabase. La respuesta pública conserva `CHAT_UNAVAILABLE`, `AI_PROVIDER_ERROR` o `REQUEST_TIMEOUT` con mensajes genéricos. Los logs del proveedor contienen únicamente `requestId`, URL saneada, status HTTP y código de error saneado; nunca incluyen el header `Authorization`, la clave, el prompt del sistema, el catálogo, los mensajes ni el cuerpo crudo de la respuesta.

Para investigar un `503 CHAT_UNAVAILABLE`, buscar el mismo `requestId` en los logs. `AI_NOT_CONFIGURED` identifica específicamente la ausencia de clave/modelo; `CHAT_UNAVAILABLE` en `chat_configuration_error` indica que falta configuración interna de Supabase o `CHAT_RATE_LIMIT_SALT`.

## Rotación de la clave

1. Crear una nueva clave en el proveedor.
2. Actualizar `AI_API_KEY` mediante `supabase secrets set AI_API_KEY`.
3. Desplegar nuevamente la función si la plataforma o el proceso lo requiere.
4. Ejecutar una consulta de comprobación desde `/chat`.
5. Revocar la clave anterior en el proveedor.

Si se sospecha exposición, revocar primero la clave comprometida, deshabilitar temporalmente la función si es necesario y revisar logs minimizados por `requestId`.

## Rollback

Para revertir una versión defectuosa de código, volver a desplegar una versión conocida de `supabase/functions/chat-turistico-ia` y conservar la migración de cuota, que es aislada y no altera tablas funcionales existentes.

Para deshabilitar inmediatamente el chat sin exponer una ruta alternativa, retirar `AI_API_KEY` o dejar de servir la función; el frontend mostrará `CHAT_UNAVAILABLE`. No configurar una llamada directa al proveedor como fallback.

La eliminación de `chat_rate_limits` y sus funciones debe realizarse únicamente mediante una migración de rollback revisada. La tabla contiene datos efímeros y anonimizados, pero su eliminación no es necesaria para volver a una versión anterior de la aplicación.

## Privacidad y alcance

El historial vive solo en el estado React durante la sesión de la vista. No se guarda en Supabase, cookies ni almacenamiento web. La primera versión no consulta Internet, clima actual, reservas o disponibilidad; únicamente utiliza los campos permitidos de `public.destinations`.
