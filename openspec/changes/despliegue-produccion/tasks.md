# Tareas: Despliegue a Producción

**Cambio**: `despliegue-produccion`  
**Estado**: Despliegue productivo verificado; smoke público parcial con incidencias y smoke autenticado pendiente

> Todas las tareas permanecen pendientes hasta ejecutar y conservar la evidencia correspondiente.

---

## Fase 1: Preparación y seguridad

- [ ] **T-1.1**: Identificar y registrar la revisión candidata, responsable, ventana de despliegue y último deployment estable para rollback.
- [ ] **T-1.2**: Ejecutar `npm run quality` en un entorno limpio y resolver únicamente bloqueos relacionados con la publicación.
- [x] **T-1.3**: Ejecutar `npm run build` y conservar evidencia del build candidato.
- [x] **T-1.4**: Inspeccionar `dist` para confirmar ausencia de secretos, `service_role`, `AI_API_KEY` y llamadas directas a Groq.
- [ ] **T-1.5**: Confirmar que migraciones, RLS, Storage, RPC y `chat-turistico-ia` están desplegados en el proyecto Supabase productivo previsto.
- [x] **T-1.6**: Preparar cuentas y datos técnicos de smoke test con nombres identificables y limpieza acotada.

## Fase 2: Configuración de Vercel

- [ ] **T-2.1**: Crear o vincular el proyecto Vercel con el repositorio y la revisión candidata.
- [x] **T-2.2**: Configurar framework Vite, comando de build, versión de Node y directorio de salida `dist`.
- [x] **T-2.3**: Configurar rewrite SPA y verificar que las rutas directas se resuelvan mediante `index.html`.
- [ ] **T-2.4**: Configurar `VITE_SUPABASE_URL` en el entorno Production y confirmar que corresponde al proyecto previsto.
- [ ] **T-2.5**: Configurar `VITE_SUPABASE_ANON_KEY` en Production y confirmar que es una clave pública, no `service_role`.
- [x] **T-2.6**: Confirmar que ningún secreto de Supabase o Groq esté definido con prefijo `VITE_`.
- [x] **T-2.7**: Definir deliberadamente si Preview hereda variables o usa un proyecto aislado, sin acceso accidental a producción.

## Fase 3: Publicación y dominio

- [x] **T-3.1**: Ejecutar el deployment de producción en Vercel y confirmar que usa la revisión candidata.
- [x] **T-3.2**: Verificar que el build remoto finalice correctamente y que Vercel publique `dist`.
- [ ] **T-3.3**: Registrar URL de deployment, ID de Vercel, revisión, fecha y estado.
- [x] **T-3.4**: Asignar o confirmar el dominio canónico HTTPS y registrar su origen exacto.
- [x] **T-3.5**: Verificar `/`, recursos estáticos y recarga directa de `/chat`, `/mapa`, `/recomendador`, `/cuenta`, `/favoritos` y `/mis-viajes`.
- [ ] **T-3.6**: Configurar Site URL y redirects productivos permitidos en Supabase Auth.

## Fase 4: Edge Function y CORS

- [ ] **T-4.1**: Leer la configuración vigente de `CHAT_ALLOWED_ORIGINS` sin exponer otros secretos.
- [ ] **T-4.2**: Añadir el origen canónico exacto a `CHAT_ALLOWED_ORIGINS`, preservando orígenes productivos todavía válidos.
- [ ] **T-4.3**: Confirmar que `CHAT_ALLOWED_ORIGINS` no contiene comodines, paths, slash final ni previews no aprobadas.
- [ ] **T-4.4**: Desplegar o confirmar la versión productiva de `chat-turistico-ia` y sus secretos obligatorios.
- [ ] **T-4.5**: Probar preflight y solicitud desde el dominio productivo y confirmar cabeceras CORS correctas.
- [ ] **T-4.6**: Probar que un origen no autorizado sea rechazado sin invocar Groq.
- [ ] **T-4.7**: Verificar una respuesta fundamentada, ausencia de dato y error seguro de la Edge Function.
- [x] **T-4.8**: Inspeccionar la red y confirmar que el navegador llama solo a Supabase, nunca directamente a Groq.

## Fase 5: Pruebas productivas

- [x] **T-5.1**: Probar acceso, restauración y cierre de sesión con una cuenta técnica productiva.
- [x] **T-5.2**: Verificar que visitantes sean redirigidos o restringidos correctamente en rutas privadas.
- [x] **T-5.3**: Agregar, persistir y retirar un favorito propio sin afectar a otro usuario.
- [ ] **T-5.4**: Crear, editar y eliminar una reseña técnica y comprobar métricas.
- [ ] **T-5.5**: Crear un itinerario técnico, agregar/quitar un destino y eliminar el plan.
- [ ] **T-5.6**: Abrir mapa, marcadores, popup, detalle, enlace externo y atribución visible.
- [ ] **T-5.7**: Generar recomendaciones, abrir un destino y verificar guardado opcional con consentimiento.
- [ ] **T-5.8**: Enviar preguntas al chat IA y comprobar continuidad, límites y respuesta fundamentada.
- [ ] **T-5.9**: Verificar acceso cruzado con dos usuarios para favoritos, reseñas, itinerarios, perfil y preferencias privadas.
- [ ] **T-5.10**: Limpiar únicamente favoritos, reseñas, itinerarios y preferencias creados por las pruebas productivas.

## Fase 6: Smoke tests y evidencias

- [x] **T-6.1**: Ejecutar `SMOKE-PROD-01` a `SMOKE-PROD-10` inmediatamente después del deployment.
- [x] **T-6.2**: Confirmar que no existan errores críticos en consola, solicitudes fallidas inesperadas ni recursos esenciales ausentes.
- [x] **T-6.3**: Conservar reporte de smoke tests con fecha, URL, revisión, navegador y resultado por escenario.
- [ ] **T-6.4**: Conservar evidencia de URL pública, deployment de Vercel, dominio canónico y build exitoso.
- [x] **T-6.5**: Conservar evidencia saneada de autenticación, módulos persistentes, mapa, recomendador y chat IA.
- [x] **T-6.6**: Confirmar que evidencias, logs, capturas y trazas no contengan claves, contraseñas, JWT ni datos personales innecesarios.
- [x] **T-6.7**: Registrar la decisión de aceptar o revertir el deployment y comunicar la URL pública aceptada.

## Fase 7: Rollback y cierre

- [ ] **T-7.1**: Documentar el deployment estable de Vercel que se promoverá ante un rollback.
- [ ] **T-7.2**: Documentar valores/configuración estables de variables sin registrar secretos completos.
- [ ] **T-7.3**: Documentar la versión estable de `chat-turistico-ia` y la lista de orígenes permitidos anterior.
- [ ] **T-7.4**: Ensayar o verificar el procedimiento de promover un deployment anterior sin cambiar datos.
- [x] **T-7.5**: Definir criterios de rollback para fallo de carga, Auth, persistencia, CORS, Edge Function o fuga de secreto.
- [ ] **T-7.6**: Si existe un criterio de rollback, ejecutarlo, repetir smoke tests mínimos y registrar la versión restaurada.
- [ ] **T-7.7**: Si no existe un criterio de rollback, cerrar el despliegue con todas las evidencias y tareas realmente verificadas.
