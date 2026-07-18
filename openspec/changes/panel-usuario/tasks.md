# Plan de Tareas: Panel de Usuario

**Cambio**: `panel-usuario`  
**Estado de Implementación**: Implementado; verificación externa pendiente (`IMPLEMENTED`)  

> Las tareas se marcan únicamente después de verificar sus criterios. Permanecen pendientes las comprobaciones que requieren la migración aplicada en Supabase, dos usuarios reales o una auditoría manual de navegador.

---

## Fase 1: Contratos y seguridad de Supabase

- [x] **T-1.1**: Auditar el esquema y las políticas reales de `public.profiles`, `favorites`, `reviews` y `trip_plans` antes de definir consultas o cambios.
- [x] **T-1.2**: Crear una migración reproducible para el bucket `avatars` con límite de 2 MiB y MIME permitidos JPEG, PNG y WebP.
- [x] **T-1.3**: Crear políticas de `storage.objects` para que cada usuario autenticado inserte, actualice y elimine únicamente objetos bajo `{auth.uid()}/`.
- [x] **T-1.4**: Definir la lectura del bucket de acuerdo con el modelo público elegido y documentar que los avatares no deben contener información sensible.
- [x] **T-1.5**: Confirmar o ajustar RLS de `public.profiles` para lectura y actualización exclusiva del propietario sin permitir modificar otro `id`.
- [ ] **T-1.6**: Verificar con dos usuarios que ninguno pueda leer/actualizar el perfil ni escribir/eliminar avatares del otro.
- [x] **T-1.7**: Verificar que las consultas de resumen solo devuelvan favoritos, reseñas e itinerarios del usuario autenticado.

## Fase 2: Servicio, validación y estado

- [x] **T-2.1**: Crear o ampliar el servicio de perfil con actualización limitada a `full_name` y `avatar_url`, filtrada por la sesión.
- [x] **T-2.2**: Implementar validación pura del nombre completo entre 2 y 80 caracteres con normalización de espacios.
- [x] **T-2.3**: Implementar validación pura del avatar para MIME permitido, archivo no vacío y máximo de 2 MiB.
- [x] **T-2.4**: Implementar carga `upsert` en la ruta estable `{user_id}/avatar.{ext}` y obtener la URL pública confirmada.
- [x] **T-2.5**: Implementar compensación o conservación del perfil anterior si Storage o la actualización de `profiles` falla parcialmente.
- [x] **T-2.6**: Crear consultas de conteo exacto para favoritos, reseñas e itinerarios propios sin descargar filas completas.
- [x] **T-2.7**: Crear consulta limitada de reseñas propias recientes con el destino relacionado para `#mis-resenas`.
- [x] **T-2.8**: Traducir errores de validación, sesión, autorización, Storage, red y servicio a mensajes seguros en español.
- [x] **T-2.9**: Ampliar el estado compartido de autenticación o cuenta para sincronizar el perfil confirmado con `UserMenu`.
- [x] **T-2.10**: Invalidar solicitudes tardías, limpiar previews y borrar datos privados al cerrar sesión o cambiar de usuario.

## Fase 3: Formulario de perfil

- [x] **T-3.1**: Crear la cabecera del panel con avatar, nombre, correo y fecha de registro disponibles.
- [x] **T-3.2**: Crear el formulario accesible para editar nombre completo con valor inicial, ayuda, validación y error asociado.
- [x] **T-3.3**: Crear el selector de avatar con tipos aceptados, descripción del límite y previsualización local.
- [x] **T-3.4**: Revocar cada URL temporal del avatar al reemplazarla, cancelar o desmontar el componente.
- [x] **T-3.5**: Implementar guardado coordinado de avatar y perfil, bloqueando envíos duplicados.
- [x] **T-3.6**: Mostrar estados diferenciados de cambios sin guardar, carga de avatar, guardado, éxito y error con reintento.
- [x] **T-3.7**: Mantener el perfil anterior y la posibilidad de reintentar cuando una operación falle.

## Fase 4: Resumen y accesos rápidos

- [x] **T-4.1**: Crear tarjetas de resumen para favoritos, reseñas publicadas e itinerarios creados con conteos accesibles.
- [x] **T-4.2**: Implementar estados de carga, cero, contenido y error para el resumen sin bloquear la edición del perfil.
- [x] **T-4.3**: Añadir enlaces reales hacia `/favoritos`, `/mis-viajes` y `/cuenta#mis-resenas`.
- [x] **T-4.4**: Crear `#mis-resenas` con conteo, estado vacío y lista limitada de reseñas propias recientes cuando existan.
- [x] **T-4.5**: Permitir navegar desde una reseña reciente al destino relacionado sin introducir una ruta nueva incompatible.
- [x] **T-4.6**: Confirmar que los conteos se actualicen después de recargar o volver al panel tras mutaciones en otras vistas.

## Fase 5: Ruta, estados y estilos

- [x] **T-5.1**: Mantener `/cuenta` protegida mediante `RequireAuth` y esperar la restauración inicial de sesión.
- [x] **T-5.2**: Diferenciar restauración, carga del panel, contenido, error con reintento y sesión vencida.
- [x] **T-5.3**: Mantener la navegación existente del menú de usuario y evitar mostrar datos de una sesión anterior.
- [x] **T-5.4**: Aplicar estilos responsive con tokens existentes a cabecera, formulario, avatar, resumen, accesos y reseñas.
- [ ] **T-5.5**: Verificar uso desde 320 px sin desplazamiento horizontal, pérdida de contenido ni controles inaccesibles.
- [ ] **T-5.6**: Verificar etiquetas, foco, anuncios de éxito/error y operación completa mediante teclado.

## Fase 6: Pruebas y cierre

- [x] **T-6.1**: Añadir pruebas de migración/configuración de Storage para bucket, límite, MIME y políticas por carpeta de usuario.
- [x] **T-6.2**: Añadir pruebas del servicio para actualización, carga de avatar, URL pública, fallos parciales y traducción de errores.
- [x] **T-6.3**: Añadir pruebas de validación para nombres y archivos en límites válidos e inválidos.
- [x] **T-6.4**: Añadir pruebas del estado de cuenta para carga, éxito, error, logout, cambio de usuario y respuestas tardías.
- [x] **T-6.5**: Añadir pruebas del formulario para valor inicial, preview, revocación, doble envío, éxito y error.
- [x] **T-6.6**: Añadir pruebas de resúmenes para conteos propios, ceros, carga, error y accesos rápidos.
- [x] **T-6.7**: Añadir pruebas de `#mis-resenas` para vacío, contenido propio y navegación al destino.
- [x] **T-6.8**: Ejecutar verificación real con dos usuarios sobre perfil, Storage y aislamiento de los tres resúmenes.
- [ ] **T-6.9**: Auditar manualmente teclado, foco, lector de pantalla básico y responsive en móvil, tablet y escritorio.
- [x] **T-6.10**: Confirmar mediante pruebas y diff que autenticación, favoritos, reseñas, itinerarios, catálogo, mapa y detalle mantienen su comportamiento.
- [x] **T-6.11**: Ejecutar todas las pruebas automatizadas y resolver únicamente regresiones relacionadas con este cambio.
- [x] **T-6.12**: Ejecutar `npm run lint` y resolver las incidencias introducidas.
- [x] **T-6.13**: Ejecutar `npm run build` y confirmar que la compilación de producción finalice correctamente.
