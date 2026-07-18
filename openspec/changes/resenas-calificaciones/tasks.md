# Plan de Tareas: Reseñas y Calificaciones

**Cambio**: `resenas-calificaciones`  
**Estado de Implementación**: Implementado / verificación ampliada de seguridad y QA pendientes (`PARTIALLY_VERIFIED`)  

> Las tareas deben ejecutarse en orden y marcarse únicamente después de verificar sus criterios. La creación de estos artefactos no autoriza adelantar casillas.

---

## Fase 1: Contrato y modelo de datos

- [x] **T-1.1**: Confirmar el tipo y las restricciones reales de `public.destinations.id`, así como la disponibilidad de la extensión necesaria para generar UUIDs.
- [x] **T-1.2**: Crear una migración para `public.reviews` con `id`, `user_id`, `destination_id`, `rating`, `comment`, `created_at` y `updated_at`, ejecutada después de la creación de `public.destinations`.
- [ ] **T-1.3**: Añadir las FKs hacia `auth.users` y `public.destinations` con `ON DELETE CASCADE`, y verificar ambas cascadas en un entorno seguro.
- [x] **T-1.4**: Añadir validaciones de base de datos para calificación entera entre 1 y 5 y comentario recortado obligatorio dentro del límite definido.
- [x] **T-1.5**: Añadir `UNIQUE (user_id, destination_id)` e índices para listar reseñas por destino y fecha.
- [x] **T-1.6**: Implementar el mantenimiento seguro de `updated_at` y restringir la edición de identidad, destino y fechas desde el cliente.
- [x] **T-1.7**: Definir una consulta o vista reproducible para obtener promedio y cantidad por destino desde `public.reviews`, incluyendo el estado sin reseñas.

## Fase 2: Seguridad y verificación RLS

- [x] **T-2.1**: Habilitar RLS y conceder lectura de reseñas a `anon` y `authenticated` sin exponer datos privados de `auth.users`.
- [x] **T-2.2**: Crear la política de `INSERT` que permita a un usuario autenticado publicar únicamente con su propio `user_id`.
- [x] **T-2.3**: Crear la política de `UPDATE` con condiciones `USING` y `WITH CHECK` que mantengan la propiedad del autor.
- [x] **T-2.4**: Crear la política de `DELETE` que permita eliminar únicamente la reseña propia.
- [x] **T-2.5**: Verificar que `anon` pueda leer pero no mutar reseñas.
- [ ] **T-2.6**: Verificar con dos usuarios que ambos lean reseñas públicas, pero ninguno edite ni elimine la reseña del otro o suplante su identidad al insertar.

## Fase 3: Servicio, validación y estado

- [x] **T-3.1**: Crear `src/api/reviewService.js` con operaciones para listar reseñas, obtener métricas, consultar la reseña propia, crear, editar y eliminar.
- [x] **T-3.2**: Añadir validadores puros para calificación 1–5, comentario recortado obligatorio y longitud máxima.
- [x] **T-3.3**: Traducir errores de red, sesión, validación, FK, duplicado, RLS y servicio a códigos internos y mensajes seguros.
- [x] **T-3.4**: Crear el propietario del estado de reseñas del destino con lista, métricas, reseña propia, carga, envío, eliminación, error y aviso.
- [x] **T-3.5**: Cargar lista y métricas públicas al abrir o cambiar el destino, y determinar la reseña propia únicamente después de restaurar la sesión.
- [x] **T-3.6**: Invalidar respuestas tardías al cambiar de destino, usuario o sesión y limpiar inmediatamente el formulario privado anterior.
- [x] **T-3.7**: Sincronizar lista, reseña propia, promedio y total únicamente después de mutaciones confirmadas por Supabase.
- [x] **T-3.8**: Evitar envíos duplicados y convertir el conflicto de unicidad en una invitación segura a editar la reseña existente.

## Fase 4: Interfaz de creación y edición

- [x] **T-4.1**: Crear un selector accesible de una a cinco estrellas con teclado, foco visible, valor textual y estado inválido.
- [x] **T-4.2**: Crear el formulario reutilizable de reseña con comentario obligatorio, límite visible, validación, cancelación y estado de envío.
- [x] **T-4.3**: Integrar el formulario en el detalle del destino sin modificar su apertura, cierre, backdrop o restitución de foco.
- [x] **T-4.4**: Mostrar modo de creación cuando no exista reseña propia y modo de edición precargado cuando el autor lo solicite.
- [x] **T-4.5**: Impedir mutaciones mientras la autenticación sea indeterminada y solicitar inicio de sesión a visitantes sin enviar datos.
- [x] **T-4.6**: Mostrar mensajes accesibles de publicación y edición correctas, errores específicos y reintento cuando corresponda.
- [ ] **T-4.7**: Aplicar estilos responsive con los tokens existentes y verificar operabilidad desde 320 px.

## Fase 5: Lista pública, métricas y eliminación

- [x] **T-5.1**: Reemplazar la lista mock por reseñas persistidas cuando Supabase esté disponible, conservando el fallback actual como solo lectura cuando no lo esté.
- [x] **T-5.2**: Mostrar calificación textual/visual, comentario y fecha de cada reseña sin exponer correo ni metadata privada.
- [x] **T-5.3**: Ordenar reseñas de forma determinista y añadir estados de carga, lista vacía y error con reintento.
- [x] **T-5.4**: Mostrar promedio con precisión acordada y cantidad total, representando “Sin calificaciones” cuando no existan filas.
- [x] **T-5.5**: Mostrar acciones de editar y eliminar únicamente en la reseña de la sesión actual.
- [x] **T-5.6**: Añadir confirmación accesible antes de eliminar y conservar la reseña si el `DELETE` falla.
- [x] **T-5.7**: Retirar la reseña y recalcular promedio y cantidad únicamente después de confirmar la eliminación.
- [x] **T-5.8**: Verificar que crear, editar o eliminar no cierre inesperadamente el detalle ni afecte selección o favoritos.

## Fase 6: Pruebas y cierre

- [x] **T-6.1**: Añadir pruebas de validación para límites de calificación, espacios, longitud y comentarios válidos.
- [x] **T-6.2**: Añadir pruebas del servicio para lectura pública, métricas, creación, edición, eliminación, duplicado y traducción de errores.
- [x] **T-6.3**: Añadir pruebas de estado para carga, cambio de destino, cambio de sesión, respuestas tardías, concurrencia y sincronización de métricas.
- [x] **T-6.4**: Añadir pruebas de integración del formulario para estrellas, comentario, creación, edición, bloqueo pendiente y solicitud de login.
- [x] **T-6.5**: Añadir pruebas de lista y eliminación para propiedad visible, confirmación, error, estado vacío y recalculado.
- [ ] **T-6.6**: Ejecutar la verificación real de restricciones, duplicados, cascadas y RLS con `anon` y dos usuarios independientes.
- [ ] **T-6.7**: Revisar manualmente mensajes, teclado, lector de pantalla básico y responsive en móvil, tablet y escritorio.
- [ ] **T-6.8**: Confirmar mediante diff que no cambiaron búsqueda, filtros, ordenamiento, favoritos ni flujos de autenticación fuera de la integración prevista.
- [x] **T-6.9**: Ejecutar todas las pruebas automatizadas y resolver únicamente regresiones relacionadas con este cambio.
- [x] **T-6.10**: Ejecutar `npm run lint` y resolver las incidencias introducidas.
- [x] **T-6.11**: Ejecutar `npm run build` y confirmar que la compilación de producción finalice correctamente.
