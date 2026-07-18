# Tareas: Pruebas y Calidad

**Cambio**: `pruebas-calidad`  
**Estado**: Implementación automatizada; verificaciones finales en curso

> Solo se marcan tareas respaldadas por ejecución. Las comprobaciones que exigen un esquema creado desde cero o escenarios aún no ejecutados permanecen pendientes.

---

## Fase 1: Inventario y base de pruebas

- [x] **T-1.1**: Inventariar pruebas actuales, módulos cubiertos, duplicidades, dependencias externas y vacíos frente a esta especificación.
- [x] **T-1.2**: Seleccionar y documentar runner, entorno DOM y utilidades de interacción compatibles con React 19 y Vite.
- [x] **T-1.3**: Reorganizar o adaptar las pruebas existentes por nivel sin perder cobertura funcional comprobada.
- [x] **T-1.4**: Definir convenciones de nombres, IDs de requisitos, fixtures, factories, limpieza, timeouts y aserciones.
- [x] **T-1.5**: Añadir comandos separados para unitarias, componentes, integración, E2E, cobertura y puerta de calidad.

## Fase 2: Pruebas unitarias

- [x] **T-2.1**: Cubrir validadores, normalizadores, selectores, reductores y utilidades compartidas en límites válidos e inválidos.
- [x] **T-2.2**: Cubrir servicios aislados para éxito, error, cancelación, timeout, respuestas tardías y datos mal formados.
- [x] **T-2.3**: Cubrir catálogo, búsqueda, filtros, orden, coordenadas y enlaces de ubicación.
- [x] **T-2.4**: Cubrir autenticación, favoritos, reseñas, viajes y panel, incluidos mapeos seguros de error.
- [x] **T-2.5**: Cubrir reglas, determinismo, reconciliación y validación del recomendador.
- [x] **T-2.6**: Cubrir contrato, historial, límites, prompt, salida y errores del chat IA sin red real.

## Fase 3: Pruebas de componentes

- [x] **T-3.1**: Configurar renderizado React, entorno DOM, interacción de usuario y adaptadores simulados por frontera.
- [x] **T-3.2**: Probar catálogo, controles, tarjetas y detalle mediante roles, nombres accesibles e interacción realista.
- [x] **T-3.3**: Probar formularios y diálogos de autenticación, restauración, foco, validación y estados de error.
- [x] **T-3.4**: Probar favoritos y reseñas para visitante, usuario, éxito, error, reintento, métricas y propiedad.
- [ ] **T-3.5**: Probar editor de viajes, duplicados, selección de día, orden y cambios sin guardar.
- [x] **T-3.6**: Probar mapa y popups con adaptador cartográfico, ciclo de vida, acciones y fallback.
- [ ] **T-3.7**: Probar panel, edición de perfil/avatar, resúmenes, limpieza y respuestas tardías.
- [x] **T-3.8**: Probar recomendador y chat IA para estados, teclado, regiones vivas, cancelación y recuperación.

## Fase 4: Integración con Supabase

- [x] **T-4.1**: Preparar Supabase local o proyecto exclusivo de pruebas y documentar variables, arranque, migración y limpieza segura.
- [x] **T-4.2**: Crear fixtures aislados y dos identidades para demostrar propiedad, lectura pública y prohibiciones cruzadas.
- [ ] **T-4.3**: Aplicar todas las migraciones desde cero y validar esquema, restricciones, privilegios, funciones y RLS.
- [x] **T-4.4**: Probar integración real del catálogo y sus datos requeridos.
- [x] **T-4.5**: Probar autenticación, perfiles y Storage de avatares con roles reales.
- [x] **T-4.6**: Probar favoritos, reseñas y métricas con aislamiento entre usuarios.
- [ ] **T-4.7**: Probar viajes y RPC para agregar, quitar, ordenar, duración y conflictos.
- [x] **T-4.8**: Probar preferencias del recomendador con consentimiento y RLS.
- [x] **T-4.9**: Probar Edge Function, catálogo autoritativo, cuota y errores del chat con proveedor IA simulado.
- [x] **T-4.10**: Garantizar que las pruebas de integración no puedan apuntar accidentalmente a producción.

## Fase 5: E2E con Playwright

- [x] **T-5.1**: Instalar y configurar Playwright, proyectos de navegador, servidor web, artefactos y selectores accesibles.
- [ ] **T-5.2**: Crear autenticación y datos E2E aislados sin compartir estado mutable entre pruebas.
- [x] **T-5.3**: Probar catálogo, búsqueda, filtros, detalle y navegación al mapa.
- [ ] **T-5.4**: Probar registro/acceso, restauración, cierre de sesión, recuperación y rutas privadas.
- [ ] **T-5.5**: Probar recorridos completos de favoritos y reseñas con persistencia y aislamiento.
- [ ] **T-5.6**: Probar creación y edición de viajes, asignación, orden, duplicados y días.
- [ ] **T-5.7**: Probar panel, perfil, avatar, resúmenes y limpieza tras cerrar sesión.
- [ ] **T-5.8**: Probar mapa, marcadores, popups, detalle, enlace externo y atribución visible.
- [ ] **T-5.9**: Probar recomendador, resultados, detalle, preferencias opcionales y agregar al viaje.
- [ ] **T-5.10**: Probar chat IA con proveedor controlado para conversación, error, cuota, cancelación y ausencia de llamadas directas desde el navegador.
- [ ] **T-5.11**: Ejecutar recorridos críticos en Chromium y la matriz adicional de navegadores acordada.

## Fase 6: Cobertura y trazabilidad

- [x] **T-6.1**: Configurar cobertura de líneas, sentencias, funciones y ramas con exclusiones justificadas.
- [x] **T-6.2**: Establecer umbrales globales mínimos y umbrales reforzados para seguridad, autorización y contratos.
- [x] **T-6.3**: Generar reportes de cobertura legibles localmente y conservables en CI.
- [x] **T-6.4**: Crear la matriz completa requisito-riesgo-nivel-archivo-caso-evidencia para todos los requisitos.
- [x] **T-6.5**: Añadir una validación que detecte requisitos obligatorios sin prueba y pruebas de aceptación sin referencia.
- [x] **T-6.6**: Revisar manualmente ramas críticas que la métrica porcentual no demuestre por sí sola.

## Fase 7: Puertas de calidad y cierre

- [x] **T-7.1**: Ejecutar todas las pruebas unitarias y de componentes y resolver únicamente defectos relacionados con esta iniciativa.
- [ ] **T-7.2**: Ejecutar integración con Supabase desde un esquema limpio y verificar aislamiento de datos.
- [x] **T-7.3**: Ejecutar Playwright sin reintentos locales ocultos y revisar trazas de cualquier fallo.
- [x] **T-7.4**: Ejecutar cobertura y confirmar todos los umbrales.
- [x] **T-7.5**: Ejecutar `npm run lint` y resolver las incidencias introducidas.
- [x] **T-7.6**: Ejecutar `npm run build` y confirmar la compilación de producción.
- [x] **T-7.7**: Ejecutar la puerta `quality` completa en un entorno limpio y reproducible.
- [x] **T-7.8**: Confirmar que reportes, capturas, trazas y logs no contienen secretos ni datos sensibles.
- [x] **T-7.9**: Actualizar la matriz con la evidencia final y dejar sin marcar cualquier requisito no demostrado.
