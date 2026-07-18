# Diseño: Pruebas y Calidad

**Cambio**: `pruebas-calidad`  
**Estado**: Diseño propuesto  
**Stack objetivo**: Node.js, React 19, Vite, Supabase y Playwright

---

## 1. Principios

- Probar comportamiento y contratos públicos, no detalles internos accidentales.
- Mantener pruebas independientes, deterministas y repetibles.
- Usar el nivel más bajo capaz de demostrar cada riesgo con fidelidad.
- Simular fronteras externas, no la lógica que se pretende verificar.
- Aislar usuarios, datos, tiempo, red y configuración.
- Tratar accesibilidad, seguridad y estados de error como comportamiento funcional.
- No acceder a producción ni guardar secretos en código, snapshots o reportes.

## 2. Arquitectura de pruebas

```text
Requisitos OpenSpec
        |
        v
Matriz de trazabilidad
        |
        +--> Unitarias: lógica pura y servicios aislados
        +--> Componentes: React + DOM + interacción
        +--> Integración: aplicación/servicios + Supabase aislado
        +--> E2E: Playwright + build servido + Supabase aislado
        |
        v
Cobertura + reportes + lint + build
        |
        v
Puerta de calidad
```

## 3. Organización prevista

La implementación podrá adaptar nombres, manteniendo fronteras equivalentes:

```text
tests/
  unit/
  components/
  integration/
  fixtures/
  helpers/
e2e/
  specs/
  fixtures/
  pages/
playwright.config.*
coverage/
test-results/
```

Los archivos deberán nombrar el módulo y el comportamiento, y cada prueba deberá referenciar al menos un ID de requisito, mediante nombre, etiqueta o metadato consultable.

## 4. Pruebas unitarias

Las unitarias cubrirán validadores, normalizadores, selectores, reductores, transformaciones, contratos de servicio, mapeo de errores, cancelación y reglas deterministas. No abrirán navegador ni conectarán con Supabase.

Casos obligatorios:

- valores válidos, límites exactos y entradas inválidas;
- Unicode, nulos, duplicados y datos mal formados;
- éxito, error, cancelación y respuesta tardía;
- inmutabilidad y orden determinista cuando aplique;
- traducción segura de errores sin filtrar datos sensibles.

## 5. Pruebas de componentes

Se utilizará un entorno DOM compatible con React y herramientas orientadas a interacción de usuario. Las consultas priorizarán roles, nombres accesibles, etiquetas y texto visible.

Cada componente crítico deberá probar:

- estado inicial, carga, contenido, vacío y error;
- interacción por teclado y controles deshabilitados;
- asociación de etiquetas, errores y regiones vivas;
- prevención de envíos duplicados;
- reintento y conservación de información válida;
- limpieza de efectos, URLs temporales, listeners y solicitudes.

Supabase, mapas y proveedor de IA se sustituirán en este nivel por adaptadores controlados con el mismo contrato público.

## 6. Integración con Supabase

### 6.1 Entorno

Las pruebas usarán Supabase local o un proyecto remoto exclusivo de pruebas. Nunca usarán producción. El esquema deberá originarse aplicando las migraciones versionadas desde cero.

La configuración se inyectará mediante variables de entorno no versionadas. Las claves privilegiadas se limitarán a preparación y limpieza; las aserciones de aplicación usarán roles `anon` o `authenticated` según el escenario.

### 6.2 Aislamiento

- Cada ejecución generará identificadores y correos únicos.
- Se crearán al menos dos usuarios para demostrar propiedad y aislamiento.
- La limpieza solo afectará registros identificados por la ejecución.
- Las pruebas no dependerán del orden ni de residuos previos.
- Las operaciones concurrentes y restricciones se comprobarán cuando sean parte del contrato.

### 6.3 Superficies

- migraciones y restricciones SQL;
- RLS y privilegios por rol;
- consultas y mutaciones de servicios;
- Storage de avatares;
- RPC del planificador y cuotas;
- Edge Function del chat con proveedor Groq simulado;
- fallos de red/servicio en pruebas separadas y controladas.

## 7. Pruebas E2E con Playwright

### 7.1 Ejecución

Playwright levantará o reutilizará de forma controlada el servidor de preview del build. La URL base se configurará por entorno. Chromium será obligatorio; Firefox y WebKit podrán formar una matriz completa o programada según costo y estabilidad documentados.

No se usarán `waitForTimeout` como sincronización habitual. Se esperarán URL, respuestas, elementos, estados accesibles o cambios persistidos. Los selectores preferirán `getByRole`, `getByLabel` y nombres visibles.

### 7.2 Recorridos críticos

1. Explorar, buscar, filtrar y abrir un destino.
2. Registrarse/iniciar sesión, restaurar sesión, cerrar sesión y proteger rutas.
3. Añadir/quitar favoritos y comprobar aislamiento.
4. Crear, editar y eliminar una reseña observando métricas.
5. Crear un viaje, añadir destinos, ordenar y validar días/duplicados.
6. Editar perfil/avatar y comprobar resúmenes del panel.
7. Abrir mapa, popup, detalle y enlace de ubicación.
8. Generar recomendaciones y usar detalle/agregar al viaje.
9. Conversar con el chat usando una Edge Function/proveedor controlado y probar error, cuota y cancelación.

### 7.3 Diagnóstico

En fallos se conservarán reporte HTML, traza, captura y video según política. Los artefactos deberán sanear tokens, secretos y conversaciones sensibles.

## 8. Cobertura

La implementación configurará cobertura de sentencias, ramas, funciones y líneas para código fuente ejecutable. Se propone como punto de partida:

| Métrica global | Umbral mínimo |
|---|---:|
| Sentencias | 80 % |
| Líneas | 80 % |
| Funciones | 80 % |
| Ramas | 75 % |

Los módulos de validación, seguridad, autorización y contratos de servicios deberán aspirar a umbrales superiores definidos durante la implementación. Archivos declarativos, entrada de aplicación y adaptadores imposibles de instrumentar podrán excluirse solo con justificación versionada. La cobertura no reemplaza los escenarios de integración o E2E.

## 9. Comandos y puertas de calidad

La implementación definirá comandos no interactivos equivalentes a:

```text
npm test
npm run test:components
npm run test:integration
npm run test:e2e
npm run test:coverage
npm run lint
npm run build
npm run quality
```

`quality` deberá fallar si falla cualquier suite obligatoria, un umbral de cobertura, lint o build. Las pruebas que requieran un entorno externo ausente deberán fallar con diagnóstico claro o pertenecer a un comando explícitamente separado; no se considerarán aprobadas silenciosamente.

## 10. Matriz de trazabilidad

La matriz será un artefacto versionado y verificable. Contendrá como mínimo:

| Requisito | Riesgo | Nivel | Archivo/caso | Estado | Evidencia |
|---|---|---|---|---|---|
| `RQ-CAL-01` | Regresión de lógica | Unitario | Pendiente | Pendiente | Reporte de pruebas |
| `RQ-CAL-02` | UI incorrecta/inaccesible | Componente | Pendiente | Pendiente | Reporte de componentes |
| `RQ-CAL-03` | Contrato/RLS incorrecto | Integración | Pendiente | Pendiente | Reporte Supabase |
| `RQ-CAL-04` | Recorrido roto | E2E | Pendiente | Pendiente | Reporte Playwright |
| `RQ-CAL-05` | Módulo sin validar | Mixto | Pendiente | Pendiente | Suites por dominio |
| `RQ-CAL-06` | Código sin ejercitar | Cobertura | Pendiente | Pendiente | Informe de cobertura |
| `RQ-CAL-07` | Defecto estático/compilación | Calidad | Pendiente | Pendiente | Logs lint/build |
| `RQ-CAL-08` | Requisito sin evidencia | Trazabilidad | Pendiente | Pendiente | Matriz validada |

La trazabilidad será bidireccional: ningún requisito obligatorio quedará sin prueba y ninguna prueba de aceptación quedará sin requisito o riesgo asociado.

## 11. CI y seguridad

La suite rápida podrá ejecutarse en cada cambio y la suite completa en la puerta de integración. La paralelización solo se habilitará cuando no comparta identidades ni datos. Se usarán límites de tiempo y reintentos únicamente para infraestructura inestable, nunca para ocultar aserciones no deterministas.

Los logs y reportes no mostrarán contraseñas, JWT, claves de Supabase privilegiadas, `AI_API_KEY`, cabeceras de autorización ni respuestas crudas del proveedor.

