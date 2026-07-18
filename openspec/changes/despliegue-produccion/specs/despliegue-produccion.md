# Especificación: Despliegue a Producción

**Cambio**: `despliegue-produccion`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)

---

## 1. Propósito

Definir los requisitos verificables para publicar la Guía Turística Ayacucho en Vercel, conectarla de forma segura con Supabase y demostrar su funcionamiento productivo. **DEBE**, **NO DEBE**, **DEBERÁ** y **NO DEBERÁ** expresan obligaciones.

## 2. Requisitos

### RQ-DEP-01: Publicación del frontend en Vercel

- El frontend DEBE publicarse en un proyecto Vercel identificable.
- El deployment DEBE ejecutar `npm run build` y publicar `dist`.
- DEBE asociarse a una revisión concreta y registrarse su ID o URL inmutable.
- Las rutas SPA DEBEN poder abrirse y recargarse directamente sin 404.
- La URL canónica DEBE usar HTTPS.

#### Escenario: deployment correcto

- **DADO** una revisión candidata con la puerta de calidad aprobada,
- **CUANDO** Vercel ejecuta el deployment Production,
- **ENTONCES** el build finaliza correctamente,
- **Y** la URL pública sirve la revisión esperada,
- **Y** `/chat`, `/mapa` y las rutas privadas devuelven la aplicación al recargarse.

### RQ-DEP-02: Variables públicas de Supabase

- Vercel Production DEBE definir `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
- La URL DEBE corresponder al proyecto Supabase productivo previsto.
- La clave DEBE ser pública `anon` o publishable.
- `service_role`, `AI_API_KEY`, claves privadas y contraseñas NO DEBEN configurarse con prefijo `VITE_`.
- Un cambio en una variable Vite DEBE producir un nuevo deployment.

#### Escenario: configuración segura

- **DADO** el entorno Production de Vercel,
- **CUANDO** se revisan nombres, alcance y tipo de variables,
- **ENTONCES** solo las dos variables públicas requeridas están disponibles para el build,
- **Y** ningún secreto aparece en el bundle ni en la evidencia.

### RQ-DEP-03: Dominio productivo y `CHAT_ALLOWED_ORIGINS`

- El origen canónico exacto DEBE registrarse en `CHAT_ALLOWED_ORIGINS` como Supabase Secret.
- El valor NO DEBE usar `*`, paths, coincidencias parciales ni slash final.
- Los orígenes existentes solo DEBEN conservarse si siguen autorizados.
- Las URLs preview NO DEBEN añadirse automáticamente.
- La URL productiva DEBE registrarse también en la configuración de redirects de Supabase Auth cuando corresponda.

#### Escenario: origen autorizado

- **DADO** el frontend abierto desde el dominio canónico,
- **CUANDO** invoca `chat-turistico-ia`,
- **ENTONCES** preflight y POST reciben las cabeceras CORS correspondientes a ese origen,
- **Y** un origen ajeno es rechazado.

### RQ-DEP-04: Edge Function del chat

- `chat-turistico-ia` DEBE estar desplegada y usar sus secretos de servidor.
- DEBE consultar el catálogo real antes de llamar a Groq.
- El navegador NO DEBE llamar directamente al dominio de Groq.
- Una respuesta disponible, un dato ausente y un error recuperable DEBEN probarse desde producción.
- Logs y respuestas NO DEBEN revelar clave, prompt, cabeceras ni cuerpo crudo del proveedor.

#### Escenario: chat productivo

- **DADO** el origen productivo autorizado y el catálogo disponible,
- **CUANDO** un usuario pregunta por un destino,
- **ENTONCES** recibe una respuesta fundamentada,
- **Y** la red muestra una solicitud a Supabase,
- **Y** no existe una solicitud del navegador a Groq.

### RQ-DEP-05: Autenticación productiva

- Supabase Auth DEBE aceptar la URL productiva configurada.
- Acceso, restauración de sesión y cierre DEBEN verificarse con una cuenta técnica.
- Las rutas privadas DEBEN restringir visitantes.
- La prueba NO DEBE registrar credenciales, tokens ni datos personales en evidencias.

#### Escenario: sesión productiva

- **DADO** una cuenta técnica confirmada,
- **CUANDO** inicia sesión desde la URL pública y recarga una ruta privada,
- **ENTONCES** la sesión se restaura y solo muestra sus datos,
- **Y** al cerrar sesión se eliminan datos privados de la interfaz.

### RQ-DEP-06: Funcionalidades críticas

- Favoritos DEBE permitir agregar, persistir y retirar un destino propio.
- Reseñas DEBE permitir crear, editar y eliminar contenido técnico y actualizar métricas.
- Itinerarios DEBE permitir crear un plan, agregar/quitar destinos y eliminar el plan técnico.
- Mapa DEBE mostrar destinos, popup, detalle, enlace y atribución.
- Recomendador DEBE generar resultados y guardar preferencias solo con consentimiento.
- Chat IA DEBE responder mediante la Edge Function.
- Las operaciones privadas DEBEN respetar aislamiento entre usuarios.

#### Escenario: recorrido privado aislado

- **DADO** dos usuarios técnicos,
- **CUANDO** el primero crea datos privados y el segundo intenta accederlos,
- **ENTONCES** RLS impide acceso o mutación cruzada,
- **Y** los datos del primero permanecen intactos.

#### Escenario: mapa y recomendador

- **DADO** la URL productiva con el catálogo disponible,
- **CUANDO** un visitante abre mapa y recomendador,
- **ENTONCES** puede usar sus acciones públicas sin autenticarse,
- **Y** cualquier persistencia solicita acceso y consentimiento según el contrato.

### RQ-DEP-07: Smoke tests posteriores

- DEBE existir una suite o lista reproducible de smoke tests ejecutada después de cada deployment Production.
- DEBE cubrir inicio, rutas SPA, Auth, favoritos, reseñas, itinerarios, mapa, recomendador y chat.
- DEBE detenerse ante proyecto incorrecto, permisos inesperados o riesgo para datos ajenos.
- Las mutaciones DEBEN usar datos técnicos identificables y limpiarse al finalizar.
- Un fallo crítico DEBE bloquear la aceptación del deployment.

#### Escenario: smoke test fallido

- **DADO** un deployment recién publicado,
- **CUANDO** falla autenticación, persistencia, CORS o chat,
- **ENTONCES** el despliegue no se declara aceptado,
- **Y** se registra evidencia saneada,
- **Y** se evalúa el rollback.

### RQ-DEP-08: Evidencias de despliegue

- DEBEN registrarse URL pública, deployment, revisión, fecha, build y resultados.
- La evidencia DEBE identificar el navegador y entorno usados.
- DEBE incluir la decisión de aceptación o rollback.
- NO DEBE incluir secretos, contraseñas, JWT, cabeceras de autorización ni datos innecesarios.

#### Escenario: despliegue aceptado

- **DADO** que build y smoke tests pasan,
- **CUANDO** se cierra la ventana de despliegue,
- **ENTONCES** existe un registro que relaciona URL, revisión y resultados,
- **Y** la URL canónica aceptada puede comunicarse sin exponer configuración sensible.

### RQ-DEP-09: Rollback

- DEBE identificarse un deployment Vercel estable anterior.
- DEBE poder promoverse o redeplegarse sin modificar datos productivos.
- La configuración estable de variables y CORS DEBE poder restaurarse.
- La versión estable de `chat-turistico-ia` DEBE estar identificada.
- El rollback NO DEBE eliminar migraciones o tablas como acción rutinaria.
- Después de revertir DEBEN ejecutarse smoke tests mínimos de inicio, Auth y chat.

#### Escenario: rollback del frontend

- **DADO** un criterio crítico de rollback,
- **CUANDO** se promueve el último deployment estable,
- **ENTONCES** el dominio canónico sirve la versión estable,
- **Y** se verifican inicio, autenticación y chat,
- **Y** los datos de usuarios permanecen intactos.

#### Escenario: rollback de CORS o Edge Function

- **DADO** que el frontend carga pero el chat falla después de un cambio productivo,
- **CUANDO** se identifica un error en origen permitido o función,
- **ENTONCES** se restaura la configuración o versión estable,
- **Y** se repite la prueba desde el dominio canónico.

## 3. Requisitos no funcionales

### RNF-DEP-01: Seguridad

- Todo tráfico productivo DEBE usar HTTPS.
- Secretos DEBEN permanecer en sus plataformas de servidor.
- Evidencias y logs DEBEN sanear valores sensibles.

### RNF-DEP-02: Reproducibilidad

- Los comandos, revisión, entorno y resultados DEBEN quedar registrados.
- El mismo código y configuración pública DEBEN permitir reconstruir el frontend desplegado.

### RNF-DEP-03: Mínimo impacto

- Las pruebas productivas DEBEN usar datos técnicos mínimos.
- La limpieza NO DEBE usar filtros amplios ni afectar datos ajenos.
- Un rollback de aplicación NO DEBE modificar datos funcionales existentes.

## 4. Criterio de cierre

El cambio solo podrá declararse implementado cuando exista una URL productiva aceptada, todas las verificaciones obligatorias estén respaldadas por evidencia saneada y no haya un criterio de rollback activo. Toda tarea no demostrada deberá permanecer pendiente.

