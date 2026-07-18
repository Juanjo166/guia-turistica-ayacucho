# Especificación: Pruebas y Calidad

**Cambio**: `pruebas-calidad`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)

---

## 1. Propósito

Definir requisitos obligatorios para verificar la calidad funcional y técnica de la Guía Turística Ayacucho. Los términos **DEBE**, **NO DEBE**, **DEBERÁ** y **NO DEBERÁ** expresan obligaciones verificables.

## 2. Requisitos

### RQ-CAL-01: Pruebas unitarias

- El proyecto DEBE disponer de pruebas unitarias rápidas y aisladas para lógica pura, servicios y contratos.
- DEBEN cubrir valores válidos, límites, entradas inválidas, Unicode, nulos, duplicados, cancelación, timeout y errores seguros cuando correspondan.
- NO DEBEN depender de navegador, Supabase real ni servicios de terceros.
- Las pruebas DEBEN ser deterministas y NO DEBEN depender del orden de ejecución.

#### Escenario: regresión en una regla pura

- **DADO** un cambio en un validador o regla de negocio,
- **CUANDO** se ejecuta la suite unitaria,
- **ENTONCES** los casos normales, límites y errores se comprueban de forma aislada,
- **Y** una desviación del contrato provoca un fallo identificable.

### RQ-CAL-02: Pruebas de componentes

- Los componentes React críticos DEBEN probarse mediante su salida e interacción observable.
- Las consultas DEBEN priorizar roles, etiquetas y nombres accesibles.
- DEBEN comprobarse estados inicial, carga, contenido, vacío, error, reintento y deshabilitado cuando existan.
- DEBEN comprobarse teclado, foco relevante, errores asociados y regiones vivas en los flujos dinámicos.
- Las dependencias externas DEBEN sustituirse por adaptadores controlados que respeten el contrato público.

#### Escenario: formulario con error recuperable

- **DADO** un componente con entrada de usuario,
- **CUANDO** el usuario introduce datos inválidos o el servicio falla,
- **ENTONCES** el error se presenta de forma accesible,
- **Y** la interfaz conserva los datos válidos,
- **Y** permite corregir o reintentar sin un envío duplicado.

### RQ-CAL-03: Integración con Supabase

- Las pruebas de integración DEBEN ejecutarse contra Supabase local o un proyecto exclusivo de pruebas.
- NO DEBEN acceder ni escribir en producción.
- El esquema DEBE poder crearse aplicando las migraciones versionadas desde cero.
- DEBEN comprobarse restricciones, privilegios, RLS, Storage, RPC y Edge Functions aplicables.
- El aislamiento por propietario DEBE demostrarse con al menos dos usuarios autenticados.
- Las pruebas DEBEN usar identificadores únicos y limpiar únicamente sus propios datos.
- Los secretos privilegiados NO DEBEN aparecer en logs ni artefactos.

#### Escenario: aislamiento entre usuarios

- **DADO** dos usuarios de prueba y datos pertenecientes al primero,
- **CUANDO** el segundo intenta leer o mutar datos privados del primero,
- **ENTONCES** Supabase rechaza la operación o devuelve un conjunto vacío según el contrato,
- **Y** los datos originales permanecen intactos.

### RQ-CAL-04: Pruebas E2E con Playwright

- El proyecto DEBE incluir pruebas E2E con Playwright para los recorridos críticos.
- Chromium DEBE formar parte de cada ejecución completa.
- La matriz adicional de navegadores DEBE documentarse y ejecutarse con una periodicidad definida.
- Los E2E DEBEN usar datos y usuarios aislados.
- DEBEN sincronizarse con estados observables y NO DEBEN depender habitualmente de pausas arbitrarias.
- En fallos DEBEN producir evidencia diagnóstica configurable, sin exponer secretos.

#### Escenario: recorrido crítico desde navegador

- **DADO** el build servido y Supabase de pruebas disponible,
- **CUANDO** Playwright ejecuta un recorrido crítico,
- **ENTONCES** interactúa mediante controles visibles y accesibles,
- **Y** comprueba navegación, persistencia y resultado final,
- **Y** conserva traza diagnóstica si el recorrido falla.

### RQ-CAL-05: Cobertura funcional por módulos

- La estrategia DEBE cubrir catálogo, autenticación, favoritos, reseñas, viajes, mapa, panel de usuario, recomendador y chat IA.
- Cada módulo DEBE tener pruebas en los niveles necesarios según sus riesgos.
- Cada módulo DEBE contemplar éxito, vacío o ausencia de datos, error recuperable y autorización cuando aplique.

#### Escenario: verificación del catálogo

- **DADO** destinos disponibles y estados simulados de vacío/error,
- **CUANDO** se ejecutan las suites del catálogo,
- **ENTONCES** se comprueban carga, respaldo, búsqueda, filtros, orden, detalle y navegación relacionada.

#### Escenario: verificación de autenticación

- **DADO** un visitante y un usuario de prueba,
- **CUANDO** se ejecutan los flujos de identidad,
- **ENTONCES** se comprueban registro, acceso, restauración, recuperación, cierre y protección de rutas.

#### Escenario: verificación de favoritos y reseñas

- **DADO** dos usuarios y un destino,
- **CUANDO** crean o modifican favoritos y reseñas,
- **ENTONCES** se comprueban idempotencia, propiedad, métricas, edición, eliminación y aislamiento.

#### Escenario: verificación de viajes y panel

- **DADO** un usuario autenticado,
- **CUANDO** administra viajes y su cuenta,
- **ENTONCES** se comprueban planes, días, orden, duplicados, perfil, avatar, resúmenes y limpieza de sesión.

#### Escenario: verificación del mapa

- **DADO** destinos con coordenadas válidas e inválidas,
- **CUANDO** se abre el mapa,
- **ENTONCES** se comprueban marcadores, omisiones, popups, detalle, atribución, enlace externo y fallback.

#### Escenario: verificación del recomendador

- **DADO** preferencias válidas, inválidas y sin coincidencias,
- **CUANDO** se generan recomendaciones,
- **ENTONCES** se comprueban validación, determinismo, motivos, respaldo, consentimiento y acciones integradas.

#### Escenario: verificación del chat IA

- **DADO** un proveedor controlado y catálogo de prueba,
- **CUANDO** el usuario conversa con el chat,
- **ENTONCES** se comprueban contrato, contexto autoritativo, historial, límites, cuota, timeout, cancelación y errores,
- **Y** el navegador no llama directamente a Groq ni recibe `AI_API_KEY`.

### RQ-CAL-06: Cobertura de código

- El proyecto DEBE medir sentencias, líneas, funciones y ramas del código fuente ejecutable.
- Los umbrales globales mínimos DEBEN ser 80 % para sentencias, líneas y funciones, y 75 % para ramas, salvo modificación explícita aprobada en el diseño.
- Seguridad, autorización y contratos críticos DEBEN tener objetivos reforzados definidos durante la implementación.
- Toda exclusión DEBE ser mínima y estar justificada en configuración versionada.
- Una caída bajo el umbral DEBE hacer fallar la puerta de calidad.

#### Escenario: cobertura insuficiente

- **DADO** que una modificación reduce una métrica bajo su umbral,
- **CUANDO** se ejecuta la cobertura,
- **ENTONCES** el comando finaliza con error,
- **Y** el reporte identifica archivos y ramas sin cubrir.

### RQ-CAL-07: Lint, build y puerta de calidad

- `npm run lint` DEBE finalizar sin incidencias introducidas.
- `npm run build` DEBE producir el build de producción correctamente.
- DEBE existir un comando no interactivo que coordine todas las verificaciones obligatorias.
- La puerta de calidad DEBE fallar si falla una suite, cobertura, lint o build.
- Una suite obligatoria NO DEBE declararse aprobada si fue omitida silenciosamente por falta de configuración.

#### Escenario: control completo

- **DADO** un entorno limpio con dependencias y variables de prueba,
- **CUANDO** se ejecuta la puerta de calidad,
- **ENTONCES** se ejecutan las suites obligatorias, cobertura, lint y build,
- **Y** el resultado global solo es exitoso si todas las etapas lo son.

### RQ-CAL-08: Matriz de trazabilidad

- DEBE existir una matriz versionada que relacione requisito, riesgo, nivel, archivo/caso, estado y evidencia.
- Todo requisito obligatorio DEBE vincularse al menos con una prueba o control verificable.
- Toda prueba de aceptación DEBE indicar el requisito o riesgo que valida.
- La matriz DEBE actualizarse cuando cambie un requisito, una prueba o su evidencia.
- Los elementos no demostrados DEBEN permanecer explícitamente pendientes.

#### Escenario: requisito sin prueba

- **DADO** un requisito obligatorio nuevo o modificado,
- **CUANDO** se valida la trazabilidad,
- **ENTONCES** la ausencia de una prueba o control asociado se reporta como pendiente o fallo,
- **Y** no se presenta el requisito como verificado.

## 3. Requisitos no funcionales

### RNF-CAL-01: Determinismo y duración

- Las pruebas DEBEN controlar reloj, aleatoriedad y red cuando influyan en el resultado.
- Los reintentos NO DEBEN ocultar defectos deterministas.
- La suite rápida y la completa DEBEN poder ejecutarse por separado.

### RNF-CAL-02: Seguridad de datos

- Las pruebas NO DEBEN usar credenciales personales ni datos de producción.
- Contraseñas, JWT, claves privilegiadas y secretos de IA NO DEBEN aparecer en repositorio, consola, capturas, trazas ni reportes.

### RNF-CAL-03: Mantenibilidad

- Fixtures y helpers DEBEN reutilizarse sin ocultar la intención del caso.
- Las aserciones DEBEN expresar comportamiento observable.
- Los fallos DEBEN producir mensajes suficientes para localizar el requisito y el escenario afectados.

## 4. Matriz inicial de trazabilidad

| Requisito | Evidencia prevista | Estado |
|---|---|---|
| `RQ-CAL-01` | Suites `unit` y reporte del runner | Pendiente |
| `RQ-CAL-02` | Suites `components` y consultas accesibles | Pendiente |
| `RQ-CAL-03` | Suite `integration`, migraciones limpias y pruebas RLS | Pendiente |
| `RQ-CAL-04` | Reporte, trazas y proyectos Playwright | Pendiente |
| `RQ-CAL-05` | Casos por los nueve módulos funcionales | Pendiente |
| `RQ-CAL-06` | Reporte y umbrales de cobertura | Pendiente |
| `RQ-CAL-07` | Resultados de lint, build y comando `quality` | Pendiente |
| `RQ-CAL-08` | Matriz completa validada bidireccionalmente | Pendiente |
| `RNF-CAL-01` | Configuración de aislamiento, reloj, red y suites | Pendiente |
| `RNF-CAL-02` | Revisión de logs y artefactos sin secretos | Pendiente |
| `RNF-CAL-03` | Convenciones, helpers y diagnóstico del runner | Pendiente |

