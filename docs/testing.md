# Estrategia de pruebas

La suite usa Vitest para lógica y contratos, React Testing Library con `user-event` para componentes, una integración remota aislada con Supabase y Playwright para recorridos de navegador. Ninguna prueba debe apuntar a producción.

## Comandos

- `npm test`: unitarias, contratos, migraciones simuladas, integración estática y componentes.
- `npm run test:unit`: suite rápida sin DOM ni red.
- `npm run test:components`: componentes React en jsdom.
- `npm run test:integration`: contratos/migraciones y verificación real del proyecto Supabase configurado.
- `npm run test:e2e`: recorridos críticos en Chromium sobre el build servido.
- `npm run test:e2e:all`: matriz Chromium, Firefox y WebKit; se ejecuta antes de releases y de forma programada.
- `npm run test:coverage`: reporte de texto, HTML, LCOV y resumen JSON.
- `npm run test:traceability`: valida referencias entre especificación, matriz y pruebas.
- `npm run quality`: puerta completa con trazabilidad, pruebas, Supabase, E2E, cobertura, lint y build.

## Convenciones y aislamiento

Los casos de aceptación incluyen un identificador `RQ-CAL-*`. Las pruebas consultan la UI por rol, etiqueta o nombre visible. No se usa `waitForTimeout` para sincronización E2E. Los errores se prueban en la frontera más baja que conserve fidelidad.

La integración lee `SUPABASE_TEST_URL` y `SUPABASE_TEST_ANON_KEY`, o las variables Vite del entorno de desarrollo. Un destino remoto requiere el argumento explícito `--allow-configured-project`, incluido solamente en el comando de integración. En un proyecto con confirmación de correo se configuran `SUPABASE_TEST_USER_A_EMAIL`, `SUPABASE_TEST_USER_A_PASSWORD`, `SUPABASE_TEST_USER_B_EMAIL` y `SUPABASE_TEST_USER_B_PASSWORD` con dos identidades técnicas confirmadas. En local puede crear cuentas con sufijo aleatorio. La limpieza se limita a filas y objetos creados por la ejecución y nunca elimina las identidades configuradas.

La suite E2E intercepta las fronteras de datos e IA: usa catálogo determinista y simula la Edge Function. Así no depende de Groq, no consume cuota pagada y puede comprobar que el navegador nunca llama directamente al proveedor.

## Cobertura

La cobertura instrumenta lógica ejecutable pura, estados, servicios Core y el núcleo de la Edge Function. Se excluyen el punto de entrada, wrappers de configuración y adaptadores delgados porque se verifican mediante componentes, integración o E2E. Los umbrales globales son 80 % para sentencias, líneas y funciones y 75 % para ramas. La Edge Function exige además 85 % de sentencias/ramas, 90 % de líneas y 80 % de funciones; el estado de autenticación exige 95 % de sentencias, 100 % de líneas/funciones y 80 % de ramas.

Los reportes se generan en `coverage/`; Playwright usa `playwright-report/` y `test-results/`. Estas carpetas están ignoradas. No deben contener JWT, contraseñas, claves privilegiadas, `AI_API_KEY`, cabeceras de autorización ni respuestas crudas del proveedor.
