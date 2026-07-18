# Plan de Tareas: Favoritos de Usuarios

**Cambio**: `favoritos-usuarios`  
**Estado de Implementación**: Pendiente (`PENDING`)  

> Las tareas deben ejecutarse en orden y marcarse únicamente después de verificar sus criterios. Este documento no autoriza adelantar casillas por haber creado la propuesta.

---

## Fase 1: Contrato y modelo de datos

- [ ] **T-1.1**: Confirmar el tipo y restricciones reales de `public.destinations.id` para que `favorites.destination_id` utilice exactamente el mismo tipo.
- [ ] **T-1.2**: Crear una migración para `public.favorites` con `user_id`, `destination_id`, `created_at`, PK compuesta `(user_id, destination_id)` y relaciones con eliminación en cascada hacia `auth.users` y `public.destinations`.
- [ ] **T-1.3**: Habilitar RLS y limitar los privilegios de tabla al rol `authenticated`, sin acceso para `anon`.
- [ ] **T-1.4**: Crear políticas independientes de `SELECT`, `INSERT` y `DELETE` restringidas por `(select auth.uid()) = user_id`, sin política de `UPDATE`.
- [ ] **T-1.5**: Verificar en Supabase que la PK compuesta rechace favoritos duplicados y que las dos claves foráneas rechacen referencias inexistentes.
- [ ] **T-1.6**: Verificar con dos usuarios que ninguno pueda leer, insertar ni eliminar favoritos pertenecientes al otro, y comprobar las cascadas de usuario y destino en un entorno seguro.

## Fase 2: Servicio y estado compartido

- [ ] **T-2.1**: Crear `src/api/favoriteService.js` con operaciones para consultar IDs, consultar destinos relacionados, guardar y eliminar favoritos, sin llamadas directas a Supabase desde componentes visuales.
- [ ] **T-2.2**: Traducir errores de red, sesión, FK y servicio a códigos internos seguros, tratando el conflicto de duplicado como una operación idempotente.
- [ ] **T-2.3**: Crear el propietario compartido del estado de favoritos con IDs guardados, carga inicial, errores y operaciones pendientes por destino.
- [ ] **T-2.4**: Cargar favoritos únicamente después de restaurar una sesión válida y limpiar todo el estado al cerrar sesión o cambiar de usuario.
- [ ] **T-2.5**: Ignorar o cancelar respuestas tardías de una sesión anterior para que nunca se muestren favoritos de otro usuario.
- [ ] **T-2.6**: Implementar guardar y quitar evitando solicitudes duplicadas y sincronizando el estado con la respuesta confirmada de Supabase.

## Fase 3: Tarjetas, autenticación y mensajes

- [ ] **T-3.1**: Añadir a `DestinationCard` un control presentacional de favorito con `aria-pressed`, nombre accesible dinámico, foco visible e indicador de operación pendiente.
- [ ] **T-3.2**: Integrar el estado de favorito en todas las tarjetas del catálogo sin modificar selección, búsqueda, filtros, ordenamiento ni apertura del detalle.
- [ ] **T-3.3**: Impedir que el clic del control de favorito abra el modal o active otra acción de la tarjeta.
- [ ] **T-3.4**: Exigir sesión antes de guardar: un visitante no debe enviar mutaciones y debe recibir un mensaje explicativo junto con la apertura del diálogo de inicio de sesión.
- [ ] **T-3.5**: Mantener deshabilitada la mutación mientras el estado inicial de autenticación sea indeterminado.
- [ ] **T-3.6**: Implementar mensajes accesibles de éxito y error para guardar y quitar, con reintento cuando corresponda y sin exponer detalles internos.
- [ ] **T-3.7**: Aplicar estilos responsive usando los tokens existentes, garantizando que el control no cubra contenido de la tarjeta y sea operable desde 320 px.

## Fase 4: Vista Mis favoritos

- [ ] **T-4.1**: Crear la vista privada `/favoritos` y protegerla con el mecanismo `RequireAuth` existente.
- [ ] **T-4.2**: Añadir un enlace “Mis favoritos” para usuarios autenticados sin modificar los flujos existentes de autenticación o cuenta.
- [ ] **T-4.3**: Consultar y mostrar exclusivamente los destinos favoritos de la sesión actual reutilizando los componentes de tarjeta y cuadrícula existentes.
- [ ] **T-4.4**: Implementar estados diferenciados de restauración de sesión, carga, lista vacía, error con reintento y lista cargada.
- [ ] **T-4.5**: Permitir quitar un favorito desde la vista y retirar su tarjeta únicamente después de confirmar la eliminación.
- [ ] **T-4.6**: Verificar navegación directa, recarga de `/favoritos`, restitución de sesión y redirección o invitación de acceso para visitantes.

## Fase 5: Pruebas y cierre

- [x] **T-5.1**: Añadir pruebas del servicio para consulta, alta, baja, duplicado idempotente y traducción de errores.
- [ ] **T-5.2**: Añadir pruebas del estado compartido para carga inicial, cambio de sesión, logout, solicitudes concurrentes y respuestas tardías.
- [ ] **T-5.3**: Añadir pruebas de integración de tarjetas para estado visual, `aria-pressed`, bloqueo pendiente y solicitud de login para visitantes.
- [ ] **T-5.4**: Añadir pruebas de la vista Mis favoritos para carga, contenido propio, lista vacía, error, reintento y eliminación.
- [ ] **T-5.5**: Ejecutar una verificación real de RLS y duplicados contra Supabase con dos usuarios independientes.
- [ ] **T-5.6**: Revisar manualmente mensajes, teclado, lector de pantalla básico y responsive en móvil, tablet y escritorio.
- [ ] **T-5.7**: Confirmar mediante diff que no cambiaron búsqueda, filtros, ordenamiento, modal ni flujos de autenticación ajenos a la integración prevista.
- [x] **T-5.8**: Ejecutar todas las pruebas automatizadas y resolver únicamente regresiones relacionadas con este cambio.
- [x] **T-5.9**: Ejecutar `npm run lint` y resolver las incidencias introducidas.
- [x] **T-5.10**: Ejecutar `npm run build` y confirmar que la compilación de producción finalice correctamente.
