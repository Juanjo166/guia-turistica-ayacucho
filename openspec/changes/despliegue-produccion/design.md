# Diseño: Despliegue a Producción

**Cambio**: `despliegue-produccion`  
**Estado**: Diseño propuesto  
**Plataformas**: Vercel, Supabase, Groq

---

## 1. Arquitectura productiva

```text
Usuario
  -> HTTPS dominio canónico de Vercel
  -> frontend React/Vite estático
       -> Supabase Auth
       -> Supabase REST/Storage/RPC
       -> Edge Function chat-turistico-ia
            -> public.destinations
            -> control de cuota
            -> Groq usando AI_API_KEY de servidor
```

Fronteras de secretos:

- Vercel recibe `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`; ambas son configuración pública del cliente.
- Supabase conserva `AI_API_KEY`, `AI_MODEL`, `CHAT_RATE_LIMIT_SALT`, `CHAT_ALLOWED_ORIGINS` y cualquier clave privilegiada.
- Ningún secreto de Supabase/Groq se copia a variables `VITE_*`, bundle, evidencias o logs compartidos.

## 2. Configuración de Vercel

La configuración prevista es:

| Campo | Valor esperado |
|---|---|
| Framework | Vite |
| Install command | `npm install` o `npm ci` según política acordada |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | Versión compatible con `package-lock.json` y Vite 8 |
| Environment | Production |

Las rutas `/chat`, `/mapa`, `/recomendador`, `/cuenta`, `/favoritos` y `/mis-viajes` son resueltas por el cliente. Vercel deberá devolver `index.html` para rutas de aplicación que no correspondan a un archivo estático. La implementación podrá usar `vercel.json` con un rewrite SPA si Vercel no lo infiere correctamente.

## 3. Variables públicas

En Vercel Production se configurarán exactamente:

```text
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

Controles:

- la URL debe ser HTTPS y corresponder al proyecto productivo previsto;
- la clave debe ser pública `anon`/publishable, nunca `service_role`;
- los valores no se incluirán en capturas ni salidas compartidas;
- cualquier cambio exige un nuevo deployment porque Vite incorpora variables durante el build;
- previews no heredarán producción sin una decisión explícita.

## 4. Dominio, Auth y CORS

Se distinguirán:

- **URL de deployment**: dirección inmutable generada por Vercel;
- **dominio canónico**: origen HTTPS que usarán los usuarios;
- **URLs preview**: temporales y no autorizadas automáticamente contra producción.

Antes de probar autenticación se añadirá el dominio canónico a Site URL/redirect URLs permitidas de Supabase Auth según los flujos utilizados.

`CHAT_ALLOWED_ORIGINS` contendrá orígenes completos separados por comas, sin path ni slash final, por ejemplo:

```text
https://dominio-productivo.example
```

La actualización debe preservar otros orígenes productivos todavía válidos y retirar dominios antiguos únicamente después de confirmar el corte. No se permiten `*`, subdominios comodín ni coincidencias parciales.

## 5. Secuencia de despliegue

### 5.1 Preparación

1. Identificar revisión candidata y responsable.
2. Ejecutar `npm run quality` y conservar resumen.
3. Ejecutar `npm run build` en limpio.
4. Inspeccionar `dist` para confirmar ausencia de secretos y llamadas directas a Groq.
5. Confirmar migraciones y Edge Function vigentes en Supabase.

### 5.2 Publicación

1. Configurar proyecto Vercel y variables Production.
2. Publicar la revisión candidata.
3. Confirmar que el deployment usa la revisión esperada.
4. Validar `/`, rutas directas y recursos estáticos.
5. Asignar o confirmar dominio canónico HTTPS.
6. Configurar redirects de Auth y `CHAT_ALLOWED_ORIGINS`.
7. Desplegar nuevamente `chat-turistico-ia` solo si cambió código o el procedimiento de secretos lo requiere.

### 5.3 Verificación

1. Probar preflight y POST de la Edge Function desde el origen productivo.
2. Confirmar que la red del navegador apunta a Supabase y no a Groq.
3. Ejecutar smoke tests públicos.
4. Iniciar sesión con una cuenta técnica productiva autorizada.
5. Ejecutar recorridos privados con datos identificables y limpiables.
6. Revisar consola, red y logs seguros por `requestId`.
7. Registrar evidencias y aprobar o revertir.

## 6. Smoke tests posteriores

| ID | Recorrido | Resultado mínimo |
|---|---|---|
| `SMOKE-PROD-01` | Inicio y catálogo | Carga destinos, búsqueda y detalle. |
| `SMOKE-PROD-02` | Rutas SPA | Recarga directa de rutas públicas/privadas sin 404. |
| `SMOKE-PROD-03` | Autenticación | Acceso, restauración y cierre correctos. |
| `SMOKE-PROD-04` | Favoritos | Agregar, persistir y retirar un destino propio. |
| `SMOKE-PROD-05` | Reseñas | Crear/editar/eliminar una reseña técnica y actualizar métricas. |
| `SMOKE-PROD-06` | Itinerarios | Crear plan, agregar/quitar destino y eliminar plan técnico. |
| `SMOKE-PROD-07` | Mapa | Mostrar marcadores, popup, detalle y atribución. |
| `SMOKE-PROD-08` | Recomendador | Generar resultados y abrir detalle; persistencia solo con consentimiento. |
| `SMOKE-PROD-09` | Chat IA | Recibir respuesta fundamentada mediante Edge Function. |
| `SMOKE-PROD-10` | Seguridad del chat | Sin clave ni solicitud directa a Groq; origen ajeno rechazado. |

Las mutaciones usarán un prefijo como `smoke-prod-<fecha>` y se revertirán al terminar. Los smoke tests se detendrán ante una señal de proyecto incorrecto, permisos inesperados o posible afectación de datos ajenos.

## 7. Evidencias

Se creará un registro de despliegue con:

```text
fecha_hora_utc
revision
vercel_deployment_id
url_deployment
url_canonica
build_status
edge_function_version
smoke_results
incidencias
decision
rollback_target
```

Las capturas, HAR, trazas o logs se sanearán. No se conservarán contraseñas, JWT, claves completas, cabeceras `Authorization`, conversaciones completas ni cuerpos crudos de Groq.

## 8. Rollback

### Frontend

1. Marcar el deployment como no aceptado.
2. Promover o redeplegar en Vercel el último deployment conocido como estable.
3. Confirmar dominio canónico y ejecutar smoke tests mínimos de inicio, Auth y chat.

### Variables

1. Restaurar los valores conocidos de la versión estable.
2. Crear un nuevo deployment si cambia una variable `VITE_*`.
3. No registrar valores completos en la evidencia.

### Edge Function y CORS

1. Restaurar `CHAT_ALLOWED_ORIGINS` a la lista estable si la modificación causó el fallo.
2. Redesplegar una versión conocida de `chat-turistico-ia` si cambió su código.
3. Deshabilitar temporalmente el chat retirando su disponibilidad solo si es imprescindible; el frontend debe fallar cerrado.
4. No eliminar `chat_rate_limits` ni migraciones funcionales como rollback rutinario.

### Datos

El rollback de frontend o función no revertirá datos de usuarios. Solo se limpiarán registros técnicos creados por smoke tests mediante operaciones normales y acotadas. Cualquier rollback de esquema requerirá una migración independiente revisada.

