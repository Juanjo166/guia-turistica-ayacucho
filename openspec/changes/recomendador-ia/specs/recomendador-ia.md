# Especificación: Recomendador de Viajes

**Cambio**: `recomendador-ia`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)

---

## 1. Propósito

Definir el comportamiento observable, contrato de recomendación, persistencia opcional y restricciones de privacidad para orientar a una persona hacia destinos de Ayacucho según preferencias estructuradas. Los términos **DEBE**, **NO DEBE** y **DEBERÁ** expresan requisitos obligatorios.

## 2. Requisitos funcionales

### RF-RECO-01: Vista del recomendador

- El sistema DEBE proporcionar la vista `/recomendador`.
- La vista DEBE ser accesible sin iniciar sesión.
- DEBE explicar que las recomendaciones son orientativas y se generan inicialmente mediante reglas locales.
- Un visitante NO DEBE verse obligado a autenticarse para completar el formulario o generar resultados.
- La navegación DEBE permitir llegar al recomendador desde una zona existente y regresar al catálogo.

#### Escenario: visitante abre el recomendador

- **DADO** un visitante sin sesión,
- **CUANDO** abre `/recomendador`,
- **ENTONCES** puede completar todas las preferencias,
- **Y** no se consulta ni persiste información privada.

### RF-RECO-02: Formulario de preferencias

- El formulario DEBE preguntar por tipo de turismo preferido.
- DEBE preguntar por un número de días entre 1 y 3.
- DEBE preguntar por presupuesto bajo, medio o alto.
- DEBE preguntar por nivel de actividad bajo, moderado o alto.
- DEBE preguntar si viaja solo, en pareja, en familia o en grupo.
- Cada grupo DEBE presentar opciones cerradas, etiquetadas y operables mediante teclado.
- Todas las preferencias DEBEN ser válidas antes de generar.

#### Escenario: formulario incompleto

- **DADO** que falta una preferencia obligatoria,
- **CUANDO** la persona intenta generar,
- **ENTONCES** el motor no se ejecuta,
- **Y** el grupo inválido muestra un mensaje asociado,
- **Y** el foco se dirige al primer error de forma predecible.

### RF-RECO-03: Generación local

- La primera versión DEBE utilizar un motor local basado en reglas.
- El motor NO DEBE invocar `fetch`, SDK de IA ni una API externa.
- NO DEBE depender de claves, conectividad externa, fecha, aleatoriedad o identidad del usuario.
- La misma combinación de preferencias y catálogo DEBE producir el mismo orden de resultados.
- El motor DEBE limitar la cantidad de recomendaciones mostradas.
- Solo DEBE recomendar IDs presentes en el catálogo actual.

#### Escenario: resultado determinista

- **DADO** el mismo catálogo y las mismas cinco preferencias,
- **CUANDO** se generan recomendaciones varias veces,
- **ENTONCES** se obtienen los mismos destinos en el mismo orden,
- **Y** no se realiza tráfico hacia un proveedor externo.

### RF-RECO-04: Personalización y clasificación

- El puntaje DEBE considerar tipo de turismo, presupuesto, actividad, compañía y días.
- El tipo de turismo DEBE tener el mayor peso individual.
- Los pesos y desempates DEBEN estar definidos explícitamente y cubiertos por pruebas.
- Un resultado con mayor compatibilidad NO DEBE aparecer detrás de otro con menor puntaje salvo por una regla documentada.
- El puntaje NO DEBE presentarse como probabilidad, garantía o porcentaje de precisión.

### RF-RECO-05: Explicaciones

- Cada destino recomendado DEBE mostrar al menos un motivo breve.
- Cada motivo DEBE derivarse de una preferencia coincidente o de una regla de respaldo declarada.
- La explicación NO DEBE inventar precios, horarios, accesibilidad, disponibilidad ni hechos ausentes del catálogo/metadatos.
- Una tarjeta DEBE mostrar como máximo tres motivos para conservar legibilidad.
- Una alternativa de respaldo DEBE identificarse como opción cercana, no como coincidencia exacta.

#### Escenario: explicación trazable

- **DADO** un resultado recomendado por naturaleza, presupuesto bajo y actividad alta,
- **CUANDO** se muestra su tarjeta,
- **ENTONCES** sus motivos mencionan únicamente factores realmente compatibles,
- **Y** no atribuyen al usuario preferencias no seleccionadas.

### RF-RECO-06: Presentación de resultados

- Cada resultado DEBE reconciliarse con un destino vigente.
- DEBE mostrar nombre, categoría, imagen y motivos.
- DEBE ofrecer una acción para ver detalles mediante el flujo existente.
- La lista DEBE distinguir generación, contenido, vacío y error recuperable.
- IDs desconocidos, repetidos o resultados mal formados DEBEN descartarse sin romper toda la vista.
- La UI DEBE mostrar un resumen de las preferencias utilizadas para esa generación.

### RF-RECO-07: Resultados desactualizados

- Si una preferencia cambia después de generar, la UI DEBE marcar los resultados como desactualizados u ocultarlos.
- Resultados anteriores NO DEBEN presentarse como si correspondieran a las nuevas respuestas.
- La persona DEBE poder generar nuevamente con las preferencias actuales.

### RF-RECO-08: Agregar al planificador

- Cada destino recomendado DEBE ofrecer “Agregar al viaje”.
- La acción DEBE reutilizar el flujo existente del planificador.
- Si no existe sesión, DEBE solicitar inicio de sesión sin ejecutar una mutación privada.
- Si existe sesión, DEBE permitir seleccionar un plan y día mediante las capacidades actuales.
- La prevención de destinos duplicados DEBE seguir aplicándose.
- El recomendador NO DEBE insertar directamente en `trip_plan_items` ni duplicar las reglas de viajes.

#### Escenario: agregar recomendación

- **DADO** un usuario autenticado con una recomendación visible,
- **CUANDO** selecciona “Agregar al viaje”,
- **ENTONCES** se abre el flujo actual del planificador,
- **Y** el destino conserva su ID real,
- **Y** las reglas de duración y duplicados permanecen activas.

### RF-RECO-09: Guardado opcional

- Un usuario autenticado DEBE poder guardar sus últimas preferencias en Supabase.
- La opción de guardado DEBE estar desmarcada inicialmente.
- Generar recomendaciones NO DEBE implicar persistencia por defecto.
- Solo un consentimiento explícito DEBE producir un `upsert`.
- Un visitante DEBE poder generar sin guardar.
- Si un visitante intenta guardar, DEBE ofrecerse iniciar sesión conservando las respuestas en memoria mientras continúe la vista.
- Un error de persistencia NO DEBE eliminar resultados válidos.

### RF-RECO-10: Recuperación de preferencias

- Al abrir la vista con sesión, el sistema PUEDE cargar las preferencias propias guardadas.
- La carga NO DEBE generar resultados automáticamente.
- Las opciones recuperadas DEBEN seguir siendo editables.
- Al cambiar de usuario o cerrar sesión se DEBEN limpiar datos privados y respuestas tardías.
- Preferencias de una sesión anterior NO DEBEN mostrarse a otra identidad.

### RF-RECO-11: Proveedor futuro

- La interfaz DEBE consumir un contrato de recomendación independiente del motor local.
- El contrato DEBE aceptar preferencias, catálogo y señal/identificador de cancelación.
- DEBE devolver proveedor, recomendaciones normalizadas y motivos.
- Una implementación futura DEBE poder sustituir el adaptador sin cambiar el formulario ni las tarjetas.
- La salida futura DEBE validarse antes de mostrarse.
- Una clave futura NO DEBE almacenarse en código cliente, variables públicas de Vite ni Supabase accesible al navegador.

### RF-RECO-12: Estados y errores

- La vista DEBE diferenciar carga del catálogo, carga privada, listo, generando, resultados, vacío y error.
- DEBE diferenciar guardado en curso, éxito y fallo.
- Durante la generación o guardado NO DEBE aceptar un envío duplicado equivalente.
- Los errores recuperables DEBEN ofrecer reintento.
- Los mensajes dinámicos DEBEN anunciarse de forma accesible.
- Ningún mensaje DEBE exponer SQL, tokens, UUID ajenos, claves o respuestas internas de un proveedor.

### RF-RECO-13: Preservación de funcionalidades

- El cambio NO DEBE alterar autenticación, perfil, favoritos, reseñas ni logout.
- NO DEBE cambiar datos, RLS ni operaciones existentes de destinos e itinerarios.
- NO DEBE modificar el comportamiento de catálogo, mapa o modal salvo entradas compatibles hacia detalle/recomendador.
- El planificador DEBE conservar creación, edición, eliminación, días, orden y prevención de duplicados.

## 3. Contrato de datos

### 3.1 Preferencias normalizadas

| Campo | Valores obligatorios |
|---|---|
| `tourismType` | `culture`, `history`, `nature`, `architecture`, `mixed` |
| `days` | `1`, `2`, `3` |
| `budget` | `low`, `medium`, `high` |
| `activityLevel` | `low`, `moderate`, `high` |
| `travelParty` | `solo`, `couple`, `family`, `group` |

No se aceptarán valores libres ni se inferirán opciones faltantes silenciosamente.

### 3.2 Resultado normalizado

Cada recomendación deberá contener:

| Campo | Restricción |
|---|---|
| `destinationId` | ID no vacío que exista en el catálogo. |
| `score` | Número finito usado solo para orden interno. |
| `reasons` | De 1 a 3 cadenas no vacías y limitadas en longitud. |
| `matchedFactors` | Factores enumerados realmente coincidentes. |

La capa de reconciliación eliminará duplicados por `destinationId` y no confiará en HTML procedente de un proveedor.

### 3.3 `public.user_recommendation_preferences`

| Campo | Restricción |
|---|---|
| `user_id` | UUID, PK y FK hacia `auth.users(id)` con eliminación en cascada. |
| `tourism_type` | `check` con los tipos permitidos. |
| `days` | `smallint`, entre 1 y 3. |
| `budget` | `check` con `low`, `medium`, `high`. |
| `activity_level` | `check` con `low`, `moderate`, `high`. |
| `travel_party` | `check` con `solo`, `couple`, `family`, `group`. |
| `created_at` | Fecha UTC no editable por el formulario. |
| `updated_at` | Fecha UTC actualizada al modificar preferencias. |

## 4. Requisitos de seguridad y privacidad

### RS-RECO-01: Propiedad de preferencias

- RLS DEBE estar habilitado.
- `select`, `insert`, `update` y `delete` DEBEN restringirse a `(select auth.uid()) = user_id` o equivalente.
- `anon` NO DEBE tener privilegios sobre la tabla.
- El cliente DEBE filtrar operaciones por el UUID de la sesión.
- Un usuario NO DEBE leer ni mutar preferencias de otro.

### RS-RECO-02: Minimización

- Supabase solo DEBE recibir los cinco valores enumerados y el propietario autenticado.
- No se DEBEN guardar resultados, motivos, prompts, mensajes, ubicación precisa ni información sensible.
- El motor local NO DEBE transmitir preferencias fuera de la aplicación.
- Los logs NO DEBEN contener sesión, tokens ni perfiles completos.

### RS-RECO-03: Proveedor remoto futuro

- Una integración futura DEBE ejecutarse mediante backend o Edge Function cuando requiera secreto.
- DEBE aplicar timeout, límites de tamaño y validación de respuesta.
- DEBE documentar qué preferencias se transmiten y revisar el consentimiento antes de activarse.
- La respuesta se DEBE tratar como no confiable y nunca renderizar como HTML directo.

#### Escenario: aislamiento

- **DADO** dos usuarios A y B con preferencias diferentes,
- **CUANDO** A consulta o intenta mutar la fila de B,
- **ENTONCES** Supabase no devuelve ni modifica la fila de B,
- **Y** las recomendaciones locales de A no utilizan datos de B.

## 5. Requisitos no funcionales

### RNF-RECO-01: Accesibilidad

- La página DEBE tener un único `h1`.
- Los grupos DEBEN utilizar `fieldset` y `legend` o semántica equivalente completa.
- Errores y ayudas DEBEN estar asociados a sus controles.
- Generación, guardado y errores DEBEN anunciarse sin depender solo del color.
- Todos los controles, tarjetas y acciones DEBEN funcionar con teclado y mostrar foco visible.

### RNF-RECO-02: Responsividad

- La vista DEBE funcionar desde 320 px.
- Formulario, resumen, tarjetas y acciones DEBEN apilarse cuando sea necesario.
- Las imágenes NO DEBEN deformarse ni desbordarse.
- No DEBE existir desplazamiento horizontal obligatorio.
- Los controles táctiles DEBEN conservar tamaño suficiente.

### RNF-RECO-03: Rendimiento y resiliencia

- La ejecución local ordinaria DEBE completarse sin llamadas de red adicionales al catálogo ya requerido.
- El motor NO DEBE mutar preferencias, catálogo ni descriptores de entrada.
- Re-renders ordinarios NO DEBEN regenerar resultados sin acción explícita.
- Respuestas tardías DEBEN descartarse.
- Un descriptor o resultado inválido NO DEBE impedir mostrar otros resultados válidos.

### RNF-RECO-04: Mantenibilidad

- Reglas, validación, reconciliación, proveedor y UI DEBEN permanecer separados.
- Los pesos y valores permitidos DEBEN tener una única fuente de verdad.
- El motor local DEBE ser una función pura o un adaptador verificable sin DOM.
- La persistencia Supabase DEBE permanecer fuera de componentes presentacionales.
- Migración y políticas DEBEN ser reproducibles desde el repositorio.

### RNF-RECO-05: Transparencia

- La UI DEBE identificar el carácter orientativo de los resultados.
- NO DEBE afirmar que una persona conversó con una IA cuando se usaron reglas.
- NO DEBE presentar puntajes internos como certeza científica.
- Los motivos DEBEN poder trazarse a reglas documentadas.

## 6. Criterios globales de aceptación

El cambio se considerará terminado únicamente cuando:

1. `/recomendador` sea accesible y solicite las cinco preferencias;
2. el motor local genere resultados deterministas sin API externa;
3. cada resultado válido muestre motivos trazables;
4. detalle y “Agregar al viaje” reutilicen los flujos existentes;
5. el planificador conserve autenticación, días y prevención de duplicados;
6. el guardado permanezca desactivado por defecto y funcione solo con consentimiento y sesión;
7. RLS aísle las preferencias de dos usuarios;
8. el contrato admita un proveedor futuro sin acoplar la UI;
9. carga, vacío, éxito y error sean accesibles y recuperables;
10. la vista funcione desde 320 px;
11. las funcionalidades actuales mantengan su comportamiento;
12. pruebas automatizadas, `npm run lint` y `npm run build` finalicen correctamente.
