# Propuesta de Cambio: Chat Turístico con IA

**Identificador**: `chat-turistico-ia`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-16  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Crear una vista o widget de chat turístico que permita formular preguntas en lenguaje natural sobre los destinos de Ayacucho. El asistente podrá orientar sobre ubicación, clima registrado, costos referenciales, dificultad cuando exista información explícita, recomendaciones y planificación de visitas.

Las respuestas se generarán mediante una API de inteligencia artificial invocada exclusivamente desde una Supabase Edge Function. El frontend nunca recibirá ni almacenará la clave del proveedor. La Edge Function consultará la tabla real `public.destinations`, seleccionará únicamente campos turísticos permitidos y los proporcionará al modelo como contexto de solo lectura.

El asistente deberá distinguir con claridad entre datos disponibles y datos ausentes. No inferirá hechos no registrados, no presentará información estática como información en tiempo real y responderá de forma explícita cuando el catálogo no permita contestar una pregunta.

## 2. Motivación

El catálogo actual presenta información útil por destino, pero obliga al viajero a abrir y comparar fichas para resolver preguntas transversales como “¿qué puedo visitar en un día?”, “¿cuál está más cerca de Huamanga?” o “¿qué debo llevar a Millpu?”. Una interfaz conversacional reduce esa fricción y facilita el descubrimiento y la planificación sin reemplazar las vistas existentes.

La mediación de una Edge Function es necesaria para:

- mantener la clave de la API de IA fuera del navegador;
- consultar en servidor la fuente real de destinos;
- controlar el prompt y el contexto entregado al modelo;
- validar entradas y salidas;
- aplicar tiempos de espera, límites de longitud y cuotas de uso;
- evitar que errores internos o datos sensibles lleguen al usuario.

## 3. Objetivos

1. Ofrecer una conversación breve, útil y accesible sobre turismo en Ayacucho.
2. Fundamentar las respuestas en los registros vigentes de `public.destinations`.
3. Proteger el secreto del proveedor y concentrar toda invocación de IA en una Supabase Edge Function.
4. Evitar alucinaciones mediante instrucciones, contexto delimitado, validación y mensajes explícitos de información no disponible.
5. Conservar el historial únicamente durante la sesión activa de la vista.
6. Integrar el chat sin alterar el comportamiento del catálogo, detalle, mapa, autenticación, favoritos, reseñas, recomendador ni planificador.

## 4. Alcance

### Incluido

1. Vista o widget React de chat turístico integrado en la aplicación.
2. Mensaje inicial, preguntas sugeridas y conversación por turnos.
3. Preguntas sobre destinos de Ayacucho, ubicación, clima almacenado, costos referenciales, dificultad documentada, recomendaciones y planificación orientativa.
4. Servicio cliente responsable de invocar la Edge Function y normalizar sus respuestas.
5. Supabase Edge Function como único intermediario con la API de IA.
6. Secreto de Supabase para la clave de la API de IA y configuración no pública del proveedor/modelo.
7. Consulta de la Edge Function a `public.destinations` en cada conversación o mediante una caché de servidor con invalidación y vigencia documentadas.
8. Lista permitida de campos turísticos enviada al modelo; exclusión de campos internos o innecesarios.
9. Prompt de sistema especializado en turismo de Ayacucho y reglas contra inyección de instrucciones.
10. Respuesta explícita de información no disponible cuando el catálogo no respalde una afirmación.
11. Historial en memoria mientras la vista permanezca montada, con límites de cantidad y tamaño.
12. Límites de longitud de preguntas y respuestas.
13. Timeout, cancelación, reintento controlado, errores seguros y límites de uso.
14. Diseño responsivo desde 320 px, navegación por teclado, foco visible y anuncios accesibles.
15. Pruebas unitarias, de integración, de seguridad del contrato y de regresión.

### Fuera de alcance

- Exponer la clave de IA en variables `VITE_*`, código frontend, respuestas HTTP o logs.
- Llamar al proveedor de IA directamente desde React o desde el servicio cliente.
- Navegación web, clima en tiempo real, reservas, pagos o confirmación de disponibilidad.
- Inventar precios, horarios, accesibilidad, dificultad, seguridad, estado de carreteras o condiciones meteorológicas.
- Diagnóstico médico o garantía de que una actividad es adecuada para una condición física concreta.
- Persistir conversaciones en Supabase, `localStorage`, cookies o perfiles de usuario en esta versión.
- Entrenar o ajustar un modelo con conversaciones de usuarios.
- Ejecutar herramientas, SQL, instrucciones del usuario o contenido incluido dentro de los registros de destinos.
- Reemplazar el recomendador basado en reglas o el planificador existentes.

## 5. Fuente de verdad y límites informativos

La fuente turística de esta versión será `public.destinations`. Su esquema actual contiene, entre otros, `name`, `category`, `short_description`, `full_description`, `location`, `distance_km`, `altitude_m`, `entry_fee`, `recommended_season`, `climate`, `travel_time` y `what_to_bring`.

El esquema actual no contiene un campo explícito de dificultad. Por tanto, el chat podrá explicar que la dificultad no está disponible, pero no deberá deducirla a partir de altitud, distancia, tiempo de viaje o equipamiento. Si en el futuro se agrega un dato de dificultad validado, deberá incorporarse deliberadamente a la lista permitida y a las pruebas antes de utilizarlo.

El campo `climate` describe el clima registrado en el catálogo y no equivale al clima actual. `entry_fee` se comunicará como costo referencial del catálogo, sin afirmar vigencia en tiempo real.

## 6. Historias de usuario

- **US-CHAT-01 — Consultar un destino**: Como visitante, quiero preguntar en lenguaje natural por un destino para encontrar información práctica sin recorrer toda la ficha.
- **US-CHAT-02 — Comparar opciones**: Como viajero, quiero comparar destinos usando datos del catálogo para decidir cuáles visitar.
- **US-CHAT-03 — Planificar**: Como viajero, quiero recibir una propuesta orientativa según mi tiempo e intereses, diferenciando datos confirmados de supuestos no disponibles.
- **US-CHAT-04 — Continuar el contexto**: Como usuario, quiero que el chat recuerde los mensajes de la sesión para hacer preguntas de seguimiento.
- **US-CHAT-05 — Empezar rápidamente**: Como visitante, quiero seleccionar preguntas sugeridas para conocer las capacidades del asistente.
- **US-CHAT-06 — Confiar en los límites**: Como usuario, quiero que el asistente reconozca cuándo no dispone de información en vez de inventarla.

## 7. Impacto esperado

### Frontend

- Nuevo componente React de chat y componentes presentacionales auxiliares.
- Servicio cliente dedicado que invoca `supabase.functions.invoke` o el contrato equivalente.
- Estado de conversación efímero, validación, cancelación y estados accesibles.
- Estilos compatibles con los tokens y patrones actuales.

### Supabase

- Nueva Edge Function, propuesta con el nombre `chat-turistico-ia`.
- Secreto `AI_API_KEY` administrado en Supabase; no se agregará su valor al repositorio.
- Variables de servidor opcionales para proveedor, modelo, timeout y límites.
- Lectura controlada de `public.destinations` y aplicación de cuotas en servidor.
- No se requieren cambios en los datos existentes de destinos para la primera versión.

### Proveedor de IA

- Solicitud de generación solo desde la Edge Function.
- Contexto con datos minimizados del catálogo y conversación acotada.
- Respuesta tratada como contenido no confiable, limitada y normalizada antes de enviarse al cliente.

## 8. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Exposición de la clave | Secreto exclusivo de la Edge Function, revisión de bundle y prohibición de variables `VITE_*`. |
| Respuestas inventadas | Prompt restrictivo, contexto estructurado, ausencia explícita, temperatura baja y pruebas de datos faltantes. |
| Inyección de prompt | Separación de roles, delimitación del catálogo como datos, rechazo de cambios de instrucciones y no ejecución de contenido. |
| Contexto desactualizado | Consulta al catálogo real por solicitud o caché de servidor con vigencia corta e invalidación documentada. |
| Costos o abuso | Límites de tamaño, historial, frecuencia y cuota; rechazo `429` y límites de tokens del proveedor. |
| Latencia o caída del proveedor | Timeout, cancelación, mensajes recuperables y reintento únicamente por acción del usuario. |
| Respuesta demasiado extensa | Límite de salida en proveedor, validación en servidor y tope visible en el contrato. |
| Datos internos en errores | Mapeo de errores, logs minimizados y respuestas públicas con códigos estables. |
| Confusión entre clima registrado y actual | Etiquetas y prompt que prohíben afirmar condiciones en tiempo real. |
| Regresión en módulos existentes | Integración aislada y pruebas de regresión de rutas y funcionalidades actuales. |

## 9. Criterios de éxito

1. El usuario puede abrir el chat, usar una sugerencia y enviar preguntas válidas.
2. Ninguna solicitud al proveedor de IA sale directamente del navegador.
3. La clave de IA existe solo como secreto de la Edge Function y no aparece en el bundle, repositorio, red del cliente ni logs.
4. Las respuestas sobre destinos se basan en registros actuales de `public.destinations`.
5. La ausencia de un dato, incluida la dificultad actual, se comunica sin inferencias ni invenciones.
6. El chat conserva una conversación acotada mientras dura la sesión de la vista y la elimina al finalizarla o recargar.
7. Preguntas, historial y respuestas respetan límites definidos tanto en cliente como en servidor.
8. Timeout, cancelación, cuota excedida, fallo de catálogo y fallo del proveedor tienen estados seguros y recuperables.
9. La experiencia funciona desde 320 px y es operable mediante teclado y tecnologías de asistencia.
10. Las pruebas unitarias, de integración y regresión pasan durante la futura implementación.
11. Las funcionalidades actuales conservan su comportamiento.

