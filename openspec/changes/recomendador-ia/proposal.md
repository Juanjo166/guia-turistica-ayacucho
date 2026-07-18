# Propuesta de Cambio: Recomendador de Viajes

**Identificador**: `recomendador-ia`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-15  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Crear una vista pública `/recomendador` donde una persona responda un formulario breve sobre su forma de viajar y obtenga destinos personalizados de Ayacucho. Cada resultado explicará por qué encaja con las preferencias indicadas y permitirá iniciar el flujo existente para agregarlo a un itinerario.

La primera versión utilizará un motor local, determinista y basado en reglas. No enviará preferencias a una API externa ni requerirá credenciales de un proveedor de IA. La separación entre interfaz, contrato de recomendación y motor permitirá incorporar posteriormente un modelo remoto sin rehacer la experiencia de usuario.

Los usuarios autenticados podrán elegir explícitamente guardar sus últimas preferencias en Supabase. Generar recomendaciones seguirá disponible sin iniciar sesión y no persistirá información por defecto.

## 2. Motivación

El catálogo permite explorar destinos individualmente, pero una persona que aún no conoce Ayacucho puede no saber cuáles encajan con su tiempo, presupuesto, ritmo o compañía. Un cuestionario breve reduce esa incertidumbre y conecta el descubrimiento con el planificador ya existente.

Comenzar con reglas locales aporta:

- disponibilidad sin depender de servicios externos;
- respuestas inmediatas y reproducibles;
- explicaciones trazables para cada recomendación;
- ausencia de costos por inferencia y de nuevas claves secretas;
- una base verificable antes de introducir un modelo probabilístico.

## 3. Objetivo

Orientar al usuario hacia destinos relevantes mediante preferencias estructuradas, explicaciones breves y acciones directas al planificador, manteniendo una arquitectura preparada para sustituir o complementar el motor local en el futuro.

## 4. Alcance

### Incluido

1. Vista pública y responsiva `/recomendador`.
2. Formulario breve con tipo de turismo, número de días, presupuesto, actividad y compañía.
3. Validación de valores cerrados antes de generar recomendaciones.
4. Motor local basado en reglas y metadatos turísticos versionados en el repositorio.
5. Clasificación determinista de destinos compatibles.
6. Explicación específica y breve para cada resultado.
7. Tarjetas con información esencial del destino y acceso a sus detalles.
8. Acción para agregar cada destino recomendado al planificador existente.
9. Solicitud de inicio de sesión solo cuando una acción privada lo requiera.
10. Guardado opcional de las últimas preferencias para usuarios autenticados.
11. Recuperación de preferencias guardadas sin generar resultados automáticamente.
12. Tabla privada y RLS de Supabase si se implementa la persistencia propuesta.
13. Contrato independiente de proveedor para una futura API o modelo de IA.
14. Estados accesibles de formulario, generación, resultados, vacío, guardado y error.
15. Pruebas del motor, persistencia, integración y regresión.

### Fuera de alcance

- Consumir OpenAI, Gemini, Anthropic u otra API externa en esta versión.
- Generar texto libre o itinerarios completos mediante un modelo generativo.
- Garantizar disponibilidad, horarios, precios o condiciones en tiempo real.
- Reservar transporte, alojamiento, entradas o servicios turísticos.
- Reemplazar el catálogo, mapa, favoritos o planificador actuales.
- Guardar preferencias de visitantes anónimos en Supabase.
- Inferir datos sensibles, ubicación exacta, edad, salud o capacidad física.
- Aprender automáticamente del comportamiento del usuario.
- Crear perfiles públicos de preferencias o compartirlos entre usuarios.

## 5. Historias de usuario

- **US-RECO-01 — Expresar preferencias**: Como visitante, quiero responder pocas preguntas para recibir orientación sin conocer previamente todos los destinos.
- **US-RECO-02 — Comprender resultados**: Como viajero, quiero saber por qué encaja cada destino para decidir con criterio.
- **US-RECO-03 — Planificar**: Como usuario, quiero agregar una recomendación a un itinerario sin repetir la búsqueda en el catálogo.
- **US-RECO-04 — Recordar preferencias**: Como usuario autenticado, quiero guardar opcionalmente mis respuestas para reutilizarlas después.
- **US-RECO-05 — Controlar privacidad**: Como usuario, quiero que mis preferencias no se guarden ni se envíen a terceros sin una acción explícita.

## 6. Impacto esperado

### Frontend

- Nueva ruta `/recomendador` y acceso desde la navegación o catálogo.
- Formulario accesible con opciones estructuradas.
- Motor local aislado de React y cubierto por pruebas unitarias.
- Tarjetas de resultados compatibles con detalle y `AddToTripDialog`.
- Contrato de proveedor que admita una implementación remota futura.

### Supabase

- Tabla propuesta `user_recommendation_preferences`, con una fila por usuario.
- Operaciones `select`, `insert`, `update` y `delete` restringidas por RLS al propietario.
- Ninguna persistencia cuando el usuario no marque la opción de guardar.
- Ninguna clave de proveedor de IA almacenada en el cliente o en la tabla.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Resultados parecen arbitrarios | Puntajes deterministas, motivos derivados de reglas coincidentes y pruebas con casos representativos. |
| Reglas quedan desalineadas del catálogo | Metadatos por ID estable, validación de cobertura y omisión segura de destinos inexistentes. |
| Se promete una precisión propia de IA | Identificar la primera versión como recomendación orientativa basada en preferencias. |
| Se guardan datos sin consentimiento | Opción desmarcada por defecto y persistencia exclusiva tras acción explícita. |
| Preferencias de usuarios se mezclan | Filtro por `user_id`, RLS por `auth.uid()` y limpieza tras logout/cambio de sesión. |
| Una API futura altera la UI | Contrato normalizado común para motor local y proveedor remoto. |
| Proveedor futuro devuelve IDs inválidos | Validar y reconciliar resultados contra el catálogo antes de mostrarlos. |
| Agregar al plan duplica destinos | Reutilizar el flujo y las restricciones existentes del planificador. |

## 8. Criterios de éxito

1. `/recomendador` funciona para visitantes y usuarios autenticados.
2. El formulario solicita las cinco preferencias obligatorias.
3. El motor local devuelve resultados deterministas sin tráfico a APIs externas.
4. Cada resultado incluye al menos un motivo relacionado con las respuestas.
5. Las recomendaciones solo contienen destinos presentes en el catálogo.
6. La acción de planificar reutiliza autenticación, selección de plan y prevención de duplicados existentes.
7. Guardar preferencias es opcional, privado y persistente para el usuario autenticado.
8. Carga, vacío, éxito y error se comunican de forma accesible.
9. La vista funciona desde 320 px.
10. Las funcionalidades actuales mantienen su comportamiento.
11. Pruebas automatizadas, lint y build pasan durante la futura implementación.
