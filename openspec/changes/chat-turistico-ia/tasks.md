# Tareas: Chat Turístico con IA

**Cambio**: `chat-turistico-ia`  
**Estado**: Implementado; auditorías externas pendientes

> Las tareas marcadas fueron verificadas mediante pruebas automatizadas, lint, build, `deno check`, inspección del bundle o revisión visual. Las restantes requieren secretos o herramientas externas.

---

## Fase 1: Contratos y configuración

- [x] **T-1.1**: Definir constantes compartidas de límites para pregunta, respuesta, historial y timeout sin exponer configuración sensible.
- [x] **T-1.2**: Definir y documentar el contrato JSON de solicitud, respuesta exitosa y errores públicos de la Edge Function.
- [x] **T-1.3**: Elegir el proveedor y modelo de IA compatibles con timeout, límite de salida y, preferentemente, respuesta estructurada.
- [x] **T-1.4**: Documentar variables de servidor y configurar `AI_API_KEY` como Supabase Secret, sin prefijo `VITE_` ni valor versionado.
- [x] **T-1.5**: Definir el mecanismo atómico de cuota para usuarios autenticados y visitantes, incluida su retención y privacidad.
- [x] **T-1.6**: Definir códigos de error estables y mensajes seguros en español.

## Fase 2: Supabase Edge Function

- [x] **T-2.1**: Crear la Edge Function `chat-turistico-ia` con métodos y cabeceras permitidos explícitamente.
- [x] **T-2.2**: Validar tipo, tamaño del cuerpo, `sessionId`, roles, alternancia, longitudes e historial total en servidor.
- [x] **T-2.3**: Ignorar o rechazar parámetros cliente para prompt, modelo, clave, herramientas, destinos y generación.
- [x] **T-2.4**: Implementar consulta autoritativa a `public.destinations` con la proyección permitida y orden estable.
- [x] **T-2.5**: Representar campos ausentes como no disponibles y abortar con `CATALOG_UNAVAILABLE` si no existe catálogo real utilizable.
- [x] **T-2.6**: Implementar selección determinista de contexto si el catálogo supera el presupuesto del modelo.
- [x] **T-2.7**: Crear y versionar el prompt de sistema especializado en turismo de Ayacucho.
- [x] **T-2.8**: Delimitar los destinos como datos no ejecutables y añadir reglas contra inyección y revelación de secretos.
- [x] **T-2.9**: Integrar el proveedor usando exclusivamente `AI_API_KEY` desde el entorno de la Edge Function.
- [x] **T-2.10**: Configurar temperatura conservadora, límite de tokens y ausencia de herramientas externas.
- [x] **T-2.11**: Implementar timeout de 15 segundos y propagación de cancelación a la llamada del proveedor.
- [x] **T-2.12**: Validar y limitar la salida a 2 000 caracteres, preservando Unicode y rechazando respuestas mal formadas.
- [x] **T-2.13**: Implementar límites de concurrencia, frecuencia y cuota con respuesta `429` y `Retry-After`.
- [x] **T-2.14**: Minimizar logs y garantizar que no contengan claves, autorizaciones, prompts completos ni conversaciones completas.
- [x] **T-2.15**: Configurar CORS únicamente para los orígenes previstos y responder de forma segura ante orígenes o métodos no permitidos.

## Fase 3: Servicio cliente y estado

- [x] **T-3.1**: Crear `touristChatService` aislado de React y del SDK del proveedor de IA.
- [x] **T-3.2**: Invocar únicamente `supabase.functions.invoke('chat-turistico-ia')` o su contrato HTTP oficial.
- [x] **T-3.3**: Implementar validación defensiva de la respuesta y mapeo de errores `400`, `408`, `429`, `502` y `503`.
- [x] **T-3.4**: Integrar `AbortSignal`, cancelación y descarte por `requestId` de respuestas tardías.
- [x] **T-3.5**: Crear estado efímero de sesión con identificador opaco y máximo de 20 mensajes.
- [x] **T-3.6**: Evitar persistencia del historial en Supabase, almacenamiento web, cookies o perfil.
- [x] **T-3.7**: Bloquear envíos duplicados mientras exista una solicitud activa.
- [x] **T-3.8**: Mostrar chat no disponible si Supabase/Edge Function no está configurado, sin llamar directamente al proveedor ni usar respuestas ficticias.

## Fase 4: Interfaz React

- [x] **T-4.1**: Crear la vista o widget `TouristChat` e integrarlo mediante una entrada compatible con la navegación existente.
- [x] **T-4.2**: Crear lista y burbujas de mensajes que rendericen solo texto seguro.
- [x] **T-4.3**: Crear compositor etiquetado con contador y máximo de 500 caracteres.
- [x] **T-4.4**: Implementar envío, cancelación y comportamiento documentado de `Enter`/`Shift+Enter`.
- [x] **T-4.5**: Incorporar preguntas sugeridas locales, visibles y operables con teclado.
- [x] **T-4.6**: Implementar estados inicial, enviando, éxito, error recuperable, timeout, sin catálogo y cuota excedida.
- [x] **T-4.7**: Anunciar mensajes y errores con regiones vivas apropiadas sin mover el foco automáticamente.
- [x] **T-4.8**: Mantener el historial visible durante la sesión y reiniciarlo al recargar o finalizar la vista.
- [x] **T-4.9**: Aplicar estilos con tokens existentes y diseño funcional desde 320 px.
- [x] **T-4.10**: Respetar foco visible, contraste, áreas táctiles y `prefers-reduced-motion`.

## Fase 5: Pruebas unitarias

- [x] **T-5.1**: Probar preguntas vacías, Unicode, límite exacto y exceso de 500 caracteres.
- [x] **T-5.2**: Probar validación de roles, cantidad, alternancia y tamaño total del historial.
- [x] **T-5.3**: Probar reducción de historial, doble envío, cancelación y descarte de respuestas tardías.
- [x] **T-5.4**: Probar mapeo del servicio cliente para todos los códigos públicos.
- [x] **T-5.5**: Probar la proyección permitida de `destinations` y exclusión de campos no necesarios.
- [x] **T-5.6**: Probar serialización de nulos/ausencias sin inferencias.
- [x] **T-5.7**: Probar construcción del prompt y rechazo de prompt/modelo/destinos proporcionados por el cliente.
- [x] **T-5.8**: Probar límite de salida, respuesta mal formada y Unicode en truncamiento seguro.
- [x] **T-5.9**: Probar timeout y cancelación de la solicitud al proveedor.
- [x] **T-5.10**: Probar concurrencia, ventana de frecuencia, cuota diaria y `Retry-After`.

## Fase 6: Pruebas de integración y seguridad

- [x] **T-6.1**: Probar el flujo React -> servicio -> Edge Function con proveedor simulado.
- [x] **T-6.2**: Verificar que la Edge Function consulta `public.destinations` y que el proveedor recibe la proyección real.
- [x] **T-6.3**: Verificar que destinos enviados o manipulados por el cliente nunca sustituyen la consulta de servidor.
- [x] **T-6.4**: Probar respuestas fundamentadas sobre ubicación, clima registrado, costo referencial y recomendaciones.
- [x] **T-6.5**: Probar que dificultad, clima actual y otros datos ausentes se declaran no disponibles.
- [x] **T-6.6**: Probar planificación orientativa sin inventar horarios, disponibilidad ni tiempos no registrados.
- [x] **T-6.7**: Probar fallo/vacío del catálogo y confirmar que en ese caso no se invoca al proveedor.
- [x] **T-6.8**: Probar inyección directa, instrucciones en historial y contenido hostil simulado dentro de un destino.
- [x] **T-6.9**: Verificar que prompt, secreto, cabeceras, trazas y respuesta cruda del proveedor no aparecen en la respuesta pública.
- [ ] **T-6.10**: Inspeccionar bundle y tráfico del navegador para confirmar ausencia de clave y llamadas directas al proveedor.
- [x] **T-6.11**: Probar preguntas sugeridas, continuidad de sesión y reinicio al recargar/desmontar.
- [x] **T-6.12**: Probar `429`, `Retry-After`, timeout, cancelación, pérdida de red y recuperación manual.

## Fase 7: Accesibilidad, regresión y cierre

- [ ] **T-7.1**: Auditar navegación completa por teclado, orden de foco, etiquetas y comportamiento del compositor.
- [ ] **T-7.2**: Auditar lector de pantalla básico, regiones vivas y mensajes de error/cuota.
- [ ] **T-7.3**: Verificar responsive en 320 px, móvil con teclado virtual, tablet y escritorio sin desbordamiento.
- [x] **T-7.4**: Confirmar que catálogo, detalle, mapa, autenticación, cuenta, favoritos, reseñas, recomendador y planificador mantienen su comportamiento.
- [x] **T-7.5**: Ejecutar `npm test` y resolver únicamente regresiones relacionadas con este cambio.
- [x] **T-7.6**: Ejecutar `npm run lint` y resolver incidencias introducidas.
- [x] **T-7.7**: Ejecutar `npm run build` y confirmar que la clave no forma parte de los artefactos de producción.
- [x] **T-7.8**: Documentar despliegue de la Edge Function, configuración de secretos, rotación de clave y rollback.

