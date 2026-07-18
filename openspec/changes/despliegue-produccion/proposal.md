# Propuesta de Cambio: Despliegue a Producción

**Identificador**: `despliegue-produccion`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-18  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Publicar la aplicación web en Vercel y verificar de extremo a extremo su funcionamiento con el proyecto productivo de Supabase. El despliegue configurará exclusivamente las variables públicas `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en Vercel, registrará el origen público exacto en `CHAT_ALLOWED_ORIGINS` y comprobará la Edge Function `chat-turistico-ia` desde el navegador desplegado.

El cambio incluye una puerta previa de build, pruebas funcionales en producción, smoke tests posteriores, recopilación de evidencias y un plan de rollback para frontend, configuración y Edge Function.

## 2. Motivación

La aplicación y sus servicios funcionan en desarrollo y disponen de una puerta de calidad automatizada. Falta establecer un proceso productivo reproducible que conecte Vercel con Supabase sin exponer secretos, valide CORS para el chat y demuestre que los módulos principales siguen operativos desde la URL pública.

## 3. Objetivos

1. Publicar el frontend Vite en Vercel mediante un despliegue reproducible.
2. Configurar correctamente las únicas variables públicas requeridas por el navegador.
3. Permitir el dominio productivo exacto en la Edge Function sin habilitar orígenes amplios.
4. Verificar autenticación y los principales recorridos públicos y privados en producción.
5. Ejecutar smoke tests inmediatamente después del despliegue.
6. Conservar evidencia suficiente para identificar versión, URL, build y resultados.
7. Disponer de rollback independiente para Vercel y `chat-turistico-ia`.

## 4. Alcance

### Incluido

- Proyecto y despliegue de producción en Vercel.
- Configuración de build Vite y fallback de rutas SPA.
- Variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en el entorno Production de Vercel.
- Obtención y validación de la URL canónica HTTPS.
- Configuración de la URL canónica en `CHAT_ALLOWED_ORIGINS` como Supabase Secret.
- Verificación de `chat-turistico-ia`, su CORS y su conexión con Groq.
- Pruebas de autenticación, favoritos, reseñas, itinerarios, mapa, recomendador y chat IA.
- Smoke tests públicos y autenticados después de publicar.
- Evidencias de URL, deployment/build, revisión desplegada y resultados.
- Rollback del frontend, variables y Edge Function.

### Fuera de alcance

- Ejecutar el despliegue durante la creación de estos artefactos.
- Cambiar reglas funcionales o diseño visual.
- Migrar a otro proveedor de hosting o base de datos.
- Exponer claves `service_role`, `AI_API_KEY` u otros secretos en Vercel.
- Usar datos personales reales para pruebas productivas.
- Ejecutar pruebas destructivas, de carga o penetración en producción.
- Borrar migraciones o datos productivos como mecanismo de rollback.

## 5. Estrategia de publicación

1. Confirmar una revisión candidata y ejecutar la puerta de calidad.
2. Generar localmente el build de producción y revisar el bundle.
3. Configurar Vercel con el repositorio, comando `npm run build` y salida `dist`.
4. Configurar las dos variables públicas en el entorno Production.
5. Publicar y registrar la URL HTTPS canónica.
6. Añadir ese origen exacto a `CHAT_ALLOWED_ORIGINS`, preservando otros orígenes productivos vigentes que sigan autorizados.
7. Verificar la Edge Function desde la URL publicada.
8. Ejecutar smoke tests y recorridos críticos.
9. Registrar evidencias y declarar el despliegue aceptado o iniciar rollback.

## 6. Criterios de éxito

1. La URL pública HTTPS carga la aplicación y las rutas directas no devuelven 404.
2. El build de Vercel finaliza con la revisión candidata y usa `dist`.
3. El navegador se conecta al proyecto Supabase previsto usando solo credenciales públicas.
4. Registro, acceso, restauración y cierre de sesión funcionan en producción.
5. Favoritos, reseñas e itinerarios respetan la identidad autenticada.
6. Mapa y recomendador cargan desde la URL pública.
7. El chat responde mediante `chat-turistico-ia` y no llama directamente a Groq.
8. CORS acepta el origen canónico y rechaza un origen no autorizado.
9. Todos los smoke tests obligatorios pasan sin errores críticos de consola o red.
10. Las evidencias permiten relacionar URL, revisión, build, fecha y resultados.
11. El rollback puede restaurar una versión conocida sin alterar datos productivos.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Variables ausentes o en entorno equivocado | Verificar nombres, alcance Production y redeploy después de cambios. |
| Secreto expuesto en Vite | Permitir únicamente URL y clave pública `anon`; inspeccionar bundle. |
| CORS bloquea el chat | Registrar el origen exacto después de conocer la URL canónica y probar preflight/POST. |
| URL preview autorizada accidentalmente | Autorizar solo dominio canónico; previews usan un entorno controlado o no acceden al chat productivo. |
| Redirect de autenticación incorrecto | Registrar la URL productiva en la configuración permitida de Supabase Auth. |
| SPA devuelve 404 al recargar | Configurar rewrite de rutas hacia `index.html` y verificar rutas directas. |
| Pruebas contaminan producción | Usar cuentas técnicas y datos con prefijo identificable; limpiar solo lo creado. |
| Regresión después de publicar | Smoke tests automáticos/manuales y rollback inmediato del deployment. |
| Edge Function incompatible | Verificar versión y redesplegar una versión conocida si falla. |

## 8. Evidencias requeridas

- URL pública canónica y fecha/hora de comprobación.
- ID o URL del deployment de Vercel y revisión desplegada.
- salida exitosa del build sin valores de secretos;
- confirmación de nombres y alcance de variables, nunca sus valores completos;
- evidencia de CORS y solicitud a `chat-turistico-ia`;
- resultados de autenticación y módulos críticos;
- reporte de smoke tests;
- decisión final: aceptado o revertido, con referencia a la versión resultante.

