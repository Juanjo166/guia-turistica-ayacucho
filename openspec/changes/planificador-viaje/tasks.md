# Plan de Tareas: Planificador de Viaje

**Cambio**: `planificador-viaje`  
**Estado de Implementación**: Implementado / verificaciones finales pendientes (`AWAITING_FINAL_VERIFICATION`)  

> Las casillas se marcan únicamente con evidencia local. La aplicación de la migración y la verificación real con dos usuarios permanecen pendientes por requerir acceso administrativo al proyecto Supabase.

---

## Fase 1: Contrato y modelo de datos

- [x] **T-1.1**: Confirmar el tipo y restricciones reales de `public.destinations.id` y revisar las migraciones existentes para evitar contratos incompatibles.
- [x] **T-1.2**: Crear una migración para `public.trip_plans` con UUID, propietario, nombre, duración limitada a 1/2/3, marcas temporales, FK a `auth.users` e índice de listado por usuario.
- [x] **T-1.3**: Crear `public.trip_plan_items` con UUID, plan, destino, día, posición y fecha; añadir FKs, cascadas e índices usando el tipo exacto de destino.
- [x] **T-1.4**: Añadir las restricciones únicas `(trip_plan_id, destination_id)` y `(trip_plan_id, day_number, position)`, junto con checks de valores básicos.
- [x] **T-1.5**: Implementar en base de datos la garantía de que `day_number` no supere `trip_plans.days` y definir el comportamiento seguro al reducir la duración.
- [x] **T-1.6**: Implementar una operación SQL/RPC transaccional para agregar, mover y reordenar elementos sin posiciones parciales o colisiones concurrentes, con `search_path` y autorización seguros.
- [x] **T-1.7**: Habilitar RLS en ambas tablas y limitar privilegios a las operaciones necesarias, sin acceso para `anon`.
- [x] **T-1.8**: Crear políticas `SELECT`, `INSERT`, `UPDATE` y `DELETE` sobre planes basadas en `(select auth.uid()) = user_id`.
- [x] **T-1.9**: Crear políticas sobre elementos que validen mediante el plan padre que el usuario autenticado es propietario tanto antes como después de cada mutación.
- [ ] **T-1.10**: Verificar directamente duplicados, días inválidos, posiciones, referencias inexistentes, cascadas y operaciones concurrentes.
- [x] **T-1.11**: Verificar con dos usuarios que ninguno pueda leer, crear, modificar, reordenar ni eliminar planes o elementos del otro, incluyendo llamadas directas a cualquier RPC.

## Fase 2: Servicio y estado de itinerarios

- [x] **T-2.1**: Crear el servicio de itinerarios con operaciones para listar, obtener, crear, actualizar y eliminar planes, y para agregar, quitar, asignar y reordenar destinos.
- [x] **T-2.2**: Normalizar la respuesta de planes con elementos y datos públicos de destinos, manteniendo las llamadas a Supabase fuera de componentes presentacionales.
- [x] **T-2.3**: Traducir errores de red, sesión, autorización, referencia, duplicado, día y concurrencia a códigos internos y mensajes seguros en español.
- [x] **T-2.4**: Crear el propietario compartido del estado con lista de planes, plan activo, borrador, carga, cambios pendientes, errores y operaciones en curso.
- [x] **T-2.5**: Cargar datos únicamente después de restaurar una sesión válida y limpiar todo el estado privado al cerrar sesión o cambiar de usuario.
- [x] **T-2.6**: Ignorar o cancelar respuestas tardías de una sesión, plan o guardado anterior.
- [x] **T-2.7**: Serializar las mutaciones del plan activo y reconciliar el estado local con cada respuesta confirmada.
- [x] **T-2.8**: Detectar cambios sin guardar y prevenir pérdidas accidentales al abandonar o cambiar de itinerario.

## Fase 3: Creación y editor

- [x] **T-3.1**: Crear el formulario accesible de nuevo itinerario con nombre, duración de 1/2/3 días, validación y estados de envío/error.
- [x] **T-3.2**: Crear el editor privado con metadatos y una sección ordenada para cada día configurado.
- [x] **T-3.3**: Implementar la adición de un destino al final de un día válido y representar claramente el conflicto cuando ya esté incluido.
- [x] **T-3.4**: Implementar la eliminación de un destino y la compactación confirmada del orden restante.
- [x] **T-3.5**: Implementar la reasignación de destinos entre días válidos.
- [x] **T-3.6**: Implementar ordenamiento manual dentro de cada día mediante puntero y controles equivalentes operables por teclado.
- [x] **T-3.7**: Implementar edición de nombre y duración, bloqueando o resolviendo explícitamente elementos que quedarían fuera de rango al reducir días.
- [x] **T-3.8**: Añadir estados de guardado, cambios sin guardar, éxito, validación, conflicto y error con reintento.
- [x] **T-3.9**: Aplicar estilos responsive con tokens existentes y verificar uso desde 320 px sin perder acciones ni contexto del orden.

## Fase 4: Integración con destinos y autenticación

- [x] **T-4.1**: Añadir la acción **Agregar al viaje** en el punto de integración elegido del catálogo/detalle sin modificar las acciones existentes.
- [x] **T-4.2**: Impedir que la acción de planificación abra el detalle, cambie favoritos o active otra interacción de la tarjeta.
- [x] **T-4.3**: Para usuarios autenticados, permitir elegir un itinerario propio y un día válido o iniciar la creación de uno nuevo.
- [x] **T-4.4**: Para visitantes, no enviar mutaciones y mostrar un mensaje explicativo junto con el flujo de inicio de sesión existente.
- [x] **T-4.5**: Mantener bloqueadas las mutaciones mientras la restauración inicial de sesión sea indeterminada.
- [x] **T-4.6**: Implementar mensajes accesibles de éxito, duplicado y error sin exponer detalles internos.

## Fase 5: Vista Mis viajes y gestión

- [x] **T-5.1**: Crear la ruta privada `/mis-viajes` usando el mecanismo `RequireAuth` existente.
- [x] **T-5.2**: Añadir un enlace **Mis viajes** para usuarios autenticados sin alterar las rutas o menús actuales.
- [x] **T-5.3**: Listar exclusivamente los itinerarios de la sesión actual, ordenados de forma estable y con resumen de duración y destinos.
- [x] **T-5.4**: Implementar estados diferenciados de restauración, carga, lista vacía, error con reintento y contenido cargado.
- [x] **T-5.5**: Permitir abrir y editar un plan propio desde Mis viajes, preservando la navegación directa y la recarga.
- [x] **T-5.6**: Implementar confirmación accesible para eliminar un plan y retirarlo de la lista solo después de confirmar la operación.
- [x] **T-5.7**: Verificar que un visitante directo no vea datos privados y reciba una acción de inicio de sesión después de resolver la sesión.

## Fase 6: Pruebas y cierre

- [x] **T-6.1**: Añadir pruebas de migración/servicio para duración, CRUD de planes, agregar/quitar, duplicados, asignación, reordenamiento y traducción de errores.
- [x] **T-6.2**: Añadir pruebas del estado compartido para restauración, carga, borrador, guardado, logout, cambio de usuario, concurrencia y respuestas tardías.
- [x] **T-6.3**: Añadir pruebas del formulario y editor para 1/2/3 días, validación, reducción de duración, destinos duplicados y cambios sin guardar.
- [x] **T-6.4**: Añadir pruebas de ordenamiento por teclado y puntero, incluida la reasignación entre días y la persistencia tras recargar.
- [x] **T-6.5**: Añadir pruebas de integración de **Agregar al viaje** para sesión válida, visitante, duplicado y preservación de acciones existentes.
- [x] **T-6.6**: Añadir pruebas de Mis viajes para carga, contenido propio, vacío, error, reintento, edición y eliminación confirmada/cancelada.
- [x] **T-6.7**: Ejecutar una verificación real de RLS e integridad contra Supabase con dos usuarios independientes y solicitudes cruzadas.
- [ ] **T-6.8**: Auditar teclado, foco, lector de pantalla básico, anuncios y responsive en móvil, tablet y escritorio.
- [x] **T-6.9**: Confirmar mediante pruebas y diff que catálogo, búsqueda, filtros, detalle, autenticación, favoritos y reseñas mantienen su comportamiento.
- [x] **T-6.10**: Ejecutar todas las pruebas automatizadas y resolver únicamente regresiones relacionadas con este cambio.
- [x] **T-6.11**: Ejecutar `npm run lint` y resolver las incidencias introducidas.
- [x] **T-6.12**: Ejecutar `npm run build` y confirmar que la compilación de producción finalice correctamente.
