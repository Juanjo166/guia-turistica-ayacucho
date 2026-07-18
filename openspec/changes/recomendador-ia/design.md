# Diseño: Recomendador de Viajes

**Cambio**: `recomendador-ia`  
**Estado**: Diseño propuesto  
**Stack**: React 19, Vite, JavaScript, Vanilla CSS y Supabase

---

## 1. Contexto actual

La aplicación ya dispone de un catálogo de destinos, modal de detalle, autenticación, favoritos y un planificador privado de uno a tres días. Los destinos tienen IDs estables y datos como categoría, distancia, ubicación, tarifa, duración de viaje e imágenes.

El cambio reutilizará esas capacidades. No creará copias de los destinos ni un segundo flujo para agregar elementos al itinerario.

## 2. Modelo de preferencias

El formulario producirá un objeto normalizado:

```text
{
  tourismType: "culture" | "history" | "nature" | "architecture" | "mixed",
  days: 1 | 2 | 3,
  budget: "low" | "medium" | "high",
  activityLevel: "low" | "moderate" | "high",
  travelParty: "solo" | "couple" | "family" | "group"
}
```

Todas las opciones serán visibles mediante etiquetas en español. Los valores internos serán estables, no dependerán del texto visual y se validarán antes de invocar el motor o Supabase.

El número de días se limita a 1, 2 o 3 para coincidir con el contrato actual del planificador.

## 3. Motor local basado en reglas

### 3.1 Metadatos de recomendación

El motor utilizará descriptores locales relacionados por `destination_id`. Cada descriptor podrá indicar:

```text
{
  destinationId,
  tourismTypes[],
  budgetLevels[],
  activityLevels[],
  travelParties[],
  suitableDays[],
  reasonLabels
}
```

Estos metadatos no duplicarán nombre, imagen, ubicación o descripción. La presentación siempre se resolverá contra el catálogo vigente. Un descriptor sin destino correspondiente será ignorado y un destino nuevo no se recomendará hasta tener metadatos verificados.

### 3.2 Puntaje

La primera versión aplicará pesos explícitos y versionados:

| Coincidencia | Peso máximo |
|---|---:|
| Tipo de turismo | 40 |
| Presupuesto | 20 |
| Nivel de actividad | 20 |
| Compañía | 15 |
| Número de días | 5 |

`mixed` distribuirá o flexibilizará la coincidencia de tipo sin superar el máximo. El motor ordenará por puntaje descendente y usará un desempate estable, por ejemplo prioridad curada, valoración disponible y finalmente ID. No usará `Math.random`, hora, historial oculto ni información no declarada.

El resultado normalizado será una lista limitada, inicialmente de tres a cinco destinos:

```text
{
  destinationId,
  score,
  reasons: string[],
  matchedFactors: string[]
}
```

La UI unirá ese resultado con el catálogo. El puntaje podrá permanecer interno; no se presentará como una probabilidad ni como precisión de una IA.

### 3.3 Explicaciones

Los motivos se construirán desde factores realmente coincidentes. Ejemplos:

- “Encaja con tu interés por la historia de Ayacucho.”
- “Su recorrido es compatible con un nivel de actividad moderado.”
- “Es una opción adecuada para visitar en familia.”
- “Se adapta a un viaje de dos días y presupuesto medio.”

Cada tarjeta mostrará entre uno y tres motivos breves. El motor no inventará precios, horarios, accesibilidad o disponibilidad. Si se aplica una regla de respaldo, el texto lo indicará como alternativa cercana y no afirmará una coincidencia inexistente.

## 4. Contrato extensible de proveedor

La UI dependerá de una interfaz equivalente a:

```text
recommendationProvider.recommend({ preferences, destinations, signal })
  -> Promise<{
       provider: "local-rules" | string,
       recommendations: Recommendation[],
       generatedAt?: string
     }>
```

Decisiones:

- El adaptador local implementará el contrato sin red.
- React no importará reglas concretas ni interpretará respuestas de un proveedor remoto.
- Un proveedor futuro deberá mapear su respuesta al mismo resultado normalizado.
- Los IDs recibidos se validarán contra el catálogo y los motivos se sanearán/limitarán.
- Se utilizará `AbortSignal` o un identificador de solicitud para descartar respuestas tardías.
- Seleccionar un proveedor remoto será configuración de aplicación, no una opción manipulable mediante la URL.
- Cualquier clave futura deberá permanecer en un servidor o Edge Function, nunca en Vite ni en el navegador.

## 5. Persistencia opcional en Supabase

### 5.1 Tabla propuesta

```text
public.user_recommendation_preferences
  user_id uuid primary key references auth.users(id) on delete cascade
  tourism_type text not null
  days smallint not null
  budget text not null
  activity_level text not null
  travel_party text not null
  created_at timestamptz not null
  updated_at timestamptz not null
```

Cada campo tendrá una restricción `check` coherente con los valores del formulario. Una fila por usuario representa sus últimas preferencias guardadas.

### 5.2 Autorización

- RLS estará habilitado.
- `select`, `insert`, `update` y `delete` exigirán `(select auth.uid()) = user_id`.
- `anon` no tendrá privilegios sobre la tabla.
- El cliente no usará `service_role`.
- El servicio filtrará explícitamente por el UUID de la sesión además de depender de RLS.

### 5.3 Consentimiento

La casilla “Guardar mis preferencias” estará desmarcada inicialmente. Solo se realizará `upsert` cuando:

1. las preferencias sean válidas;
2. exista una sesión autenticada;
3. el usuario haya marcado la opción;
4. se confirme la generación o una acción explícita de guardado.

Para visitantes, generar seguirá funcionando. Si intentan guardar, se ofrecerá iniciar sesión sin perder las selecciones actuales. No se usará `localStorage` como persistencia implícita de preferencias personales.

Al abrir la vista con sesión, las preferencias guardadas podrán precargar el formulario, pero no generarán resultados automáticamente. Tras logout o cambio de usuario se limpiarán preferencias privadas, mensajes y respuestas tardías.

## 6. Integración con catálogo y planificador

Cada recomendación se reconciliará con un destino real del catálogo y mostrará como mínimo nombre, categoría, imagen y motivos. Podrá ofrecer:

- **Ver detalles**, mediante el modal o mecanismo existente;
- **Agregar al viaje**, mediante `AddToTripDialog` y `TripsContext` existentes.

Si no hay sesión al agregar, se reutilizará el diálogo de inicio de sesión y el aviso actual. La prevención de duplicados, validación de días, selección de itinerario y RLS seguirán perteneciendo al planificador; el recomendador no replicará esas reglas.

## 7. Estructura de `/recomendador`

1. Encabezado con propósito y aviso de recomendación orientativa.
2. Formulario de preferencias con cinco grupos etiquetados.
3. Opción de guardado, visible o contextual según la sesión.
4. Acción principal “Generar recomendaciones”.
5. Región de estado para procesamiento, guardado, éxito o error.
6. Resumen de las preferencias utilizadas.
7. Lista de recomendaciones explicadas.
8. Estado vacío o alternativo cuando no existan coincidencias suficientes.
9. Acciones a detalle, catálogo y planificador.

Cambiar una respuesta después de generar marcará los resultados como desactualizados o los ocultará hasta generar nuevamente; no se presentarán como correspondientes a datos nuevos.

## 8. Estados y errores

Se distinguirán:

- carga inicial del catálogo;
- carga de preferencias guardadas;
- formulario listo;
- validación incompleta;
- generación en curso;
- resultados disponibles;
- sin coincidencias suficientes;
- guardado en curso y guardado confirmado;
- error recuperable del catálogo o persistencia;
- sesión requerida para guardar o planificar;
- proveedor futuro no disponible.

Un error al guardar no eliminará las recomendaciones generadas. Un error del motor no alterará el formulario. Los mensajes traducirán errores a español seguro y no mostrarán SQL, tokens ni respuestas internas de proveedores.

## 9. Accesibilidad y diseño responsivo

- Un único `h1` y secciones con títulos jerárquicos.
- `fieldset` y `legend` para cada grupo de opciones.
- Errores asociados mediante `aria-describedby` y `aria-invalid` cuando corresponda.
- Estado dinámico anunciado con `role="status"`; errores con `role="alert"`.
- Resultados en una lista semántica, sin comunicar compatibilidad solo mediante color.
- Botones y enlaces con nombre comprensible y foco visible.
- Desde 320 px, grupos, resumen, tarjetas y acciones se apilarán sin desplazamiento horizontal.
- Imágenes con texto alternativo y proporción estable.
- Respeto por `prefers-reduced-motion` y tokens visuales existentes.

## 10. Seguridad y privacidad

- El motor local no realizará solicitudes de red.
- Solo se enviarán a Supabase valores enumerados y el UUID de la sesión.
- No se almacenarán resultados, prompts, conversaciones ni datos sensibles.
- Las preferencias guardadas serán privadas mediante RLS.
- Una integración futura requerirá revisión de consentimiento, minimización de datos, límites, timeout y tratamiento de respuestas no confiables.
- El navegador nunca contendrá una clave secreta de un proveedor futuro.

## 11. Límites de integración

- No cambiar contratos ni RLS de destinos, favoritos, reseñas o itinerarios.
- No alterar login, registro, recuperación, perfil o logout.
- No modificar la lógica de duplicados o duración del planificador.
- No cambiar el comportamiento de catálogo, mapa o modal salvo enlaces/acciones de entrada compatibles.
- No etiquetar como “IA generativa” una respuesta producida por reglas locales.

## 12. Estrategia de verificación

1. Probar todas las opciones y límites del formulario.
2. Verificar resultados deterministas para combinaciones representativas.
3. Comprobar que cada explicación corresponde a una regla coincidente.
4. Validar cobertura y referencias de todos los descriptores de destinos.
5. Confirmar que el motor local no usa `fetch` ni SDK externos.
6. Probar detalle y agregar al plan con y sin sesión.
7. Aplicar la migración y verificar RLS con dos usuarios.
8. Confirmar consentimiento desmarcado, guardado, carga, actualización y logout.
9. Simular proveedor tardío, error y IDs inválidos mediante un adaptador de prueba.
10. Auditar teclado, foco y responsive desde 320 px.
11. Ejecutar pruebas automatizadas, `npm run lint` y `npm run build`.
