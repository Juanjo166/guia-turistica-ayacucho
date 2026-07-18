# Propuesta de Cambio: Pruebas y Calidad

**Identificador**: `pruebas-calidad`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-17  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Establecer una estrategia de calidad automatizada y trazable para la aplicación completa. El cambio organizará pruebas unitarias, de componentes, de integración con Supabase y end-to-end con Playwright, además de cobertura, lint y build como controles obligatorios.

La estrategia cubrirá catálogo, autenticación, favoritos, reseñas, viajes, mapa, panel de usuario, recomendador y chat turístico con IA. Cada requisito tendrá evidencia identificable en una matriz de trazabilidad para detectar vacíos, duplicidad y regresiones.

## 2. Motivación

El proyecto ya dispone de comprobaciones automatizadas, pero necesita una política transversal que diferencie niveles de prueba, controle datos y entornos, mida cobertura y documente qué requisito valida cada suite. Sin esa estructura, una ejecución exitosa puede ocultar rutas críticas sin comprobar o depender excesivamente de pruebas basadas en inspección estática.

## 3. Objetivos

1. Definir una pirámide de pruebas rápida, determinista y mantenible.
2. Probar componentes mediante comportamiento observable y accesible.
3. Validar contratos, migraciones, RLS y operaciones reales contra Supabase aislado.
4. Verificar recorridos críticos en navegadores reales con Playwright.
5. Cubrir todos los módulos funcionales de la aplicación.
6. Medir cobertura con umbrales explícitos y excepciones justificadas.
7. ejecutar pruebas, cobertura, lint y build como puertas de calidad reproducibles.
8. Mantener trazabilidad bidireccional entre requisitos y casos de prueba.

## 4. Alcance

### Incluido

- Pruebas unitarias de validadores, normalizadores, reductores, servicios y utilidades.
- Pruebas de componentes React con interacción de usuario, estados y accesibilidad básica.
- Pruebas de integración contra una instancia aislada de Supabase, incluidas migraciones, RLS, Storage, RPC y Edge Functions cuando corresponda.
- Pruebas E2E con Playwright para Chromium y una selección documentada de navegadores/proyectos adicionales.
- Escenarios positivos, vacíos, errores, autorización, aislamiento entre usuarios y recuperación.
- Cobertura de catálogo, autenticación, favoritos, reseñas, viajes, mapa, panel, recomendador y chat IA.
- Reportes de cobertura y resultados de Playwright conservables como artefactos de CI.
- Comandos reproducibles para pruebas, cobertura, lint y build.
- Matriz de trazabilidad versionada entre requisitos y pruebas.

### Fuera de alcance

- Implementar las pruebas o instalar herramientas como parte de esta propuesta.
- Cambiar reglas funcionales de los módulos existentes.
- Ejecutar pruebas contra datos de producción.
- Usar credenciales personales o secretos de producción.
- Realizar pruebas de carga, penetración formal o auditorías certificadas.
- Exigir llamadas pagadas reales al proveedor de IA en cada ejecución.
- Corregir defectos funcionales descubiertos; se registrarán y priorizarán por separado.

## 5. Enfoque propuesto

| Nivel | Propósito | Dependencias externas |
|---|---|---|
| Unitarias | Lógica pura, límites, errores y contratos | Ninguna |
| Componentes | Renderizado y comportamiento React observable | Servicios simulados por frontera |
| Integración | SQL, RLS, Storage, RPC, servicios y Edge Functions | Supabase aislado |
| E2E | Recorridos completos desde el navegador | Aplicación compilada y entorno de prueba |

Las pruebas unitarias y de componentes formarán la base rápida. Las integraciones comprobarán las fronteras que no pueden simularse con fidelidad. Los E2E se reservarán para recorridos críticos y riesgos de integración, evitando duplicar exhaustivamente los casos ya cubiertos en niveles inferiores.

## 6. Módulos críticos

- **Catálogo**: carga, respaldo, búsqueda, filtros, orden, detalle y estados.
- **Autenticación**: registro, acceso, recuperación, cierre, restauración y rutas privadas.
- **Favoritos**: alta, baja, idempotencia, sesión e aislamiento por usuario.
- **Reseñas**: lectura pública, creación, edición, eliminación, métricas y propiedad.
- **Viajes**: creación de planes, asignación, orden, días, duplicados y RLS.
- **Mapa**: coordenadas, marcadores, popups, detalle, atribución y fallos de teselas.
- **Panel**: perfil, avatar, resúmenes, reseñas recientes y limpieza de sesión.
- **Recomendador**: validación, determinismo, motivos, preferencias y acciones derivadas.
- **Chat IA**: contrato cliente/Edge Function, catálogo autoritativo, límites, cuota, cancelación, seguridad y errores de Groq mediante simulación controlada.

## 7. Criterios de éxito

1. Todos los niveles de prueba tienen alcance, convenciones y comandos documentados.
2. Los nueve módulos cuentan con escenarios automatizados proporcionales a su riesgo.
3. Las integraciones de datos se ejecutan únicamente contra Supabase aislado y demuestran RLS con al menos dos identidades.
4. Los E2E críticos pasan de forma repetible sin depender de producción ni del proveedor de IA real.
5. La cobertura cumple los umbrales acordados y no disminuye sin justificación explícita.
6. `npm test`, la suite de componentes/integración, Playwright, lint y build finalizan correctamente.
7. La matriz permite ir de cada requisito a sus pruebas y de cada prueba al requisito que respalda.

## 8. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| E2E inestables | Esperas por estado observable, selectores accesibles, datos aislados y prohibición de pausas arbitrarias. |
| Contaminación de datos | Proyecto/local stack exclusivo, fixtures con prefijo de ejecución y limpieza segura. |
| Falsa confianza por mocks | Simular solo fronteras en componentes y validar contratos reales en integración. |
| Suite lenta | Pirámide de pruebas, paralelismo seguro y separación entre suite rápida y completa. |
| Secretos en CI | Variables protegidas, valores de prueba y saneamiento de logs/artefactos. |
| Costos de IA | Proveedor simulado por defecto y prueba real opcional, manual y separada. |
| Cobertura usada como objetivo vacío | Umbrales combinados con casos basados en requisitos y revisión de ramas críticas. |

## 9. Impacto esperado

- Nuevas dependencias y configuración de pruebas en una fase de implementación posterior.
- Fixtures, fábricas, utilidades de autenticación y proyectos Playwright aislados.
- Posibles ajustes menores de inyección de dependencias para facilitar pruebas, sin alterar comportamiento.
- Nuevos comandos de calidad y artefactos de reporte.
- Documentación de trazabilidad mantenida junto con las pruebas.

