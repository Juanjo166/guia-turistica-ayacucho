# Especificación: Favoritos de Usuarios

**Cambio**: `favoritos-usuarios`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)  

---

## 1. Propósito

Definir el comportamiento observable, el modelo de persistencia y las restricciones de seguridad para que cada usuario autenticado gestione una colección privada de destinos favoritos. Los términos **DEBE**, **NO DEBE** y **DEBERÁ** expresan requisitos obligatorios.

## 2. Requisitos funcionales

### RF-FAV-01: Guardar un destino

- Un usuario autenticado DEBE poder guardar un destino desde su tarjeta.
- La operación DEBE persistir una relación entre el UUID de la sesión y el identificador del destino en Supabase.
- El estado visual DEBE cambiar a guardado únicamente cuando la operación se confirme o DEBE revertirse si una actualización optimista falla.
- Mientras la operación esté pendiente, el sistema NO DEBE enviar otra mutación para la misma pareja usuario-destino.
- La interfaz DEBE mostrar una confirmación accesible cuando el destino quede guardado.

#### Escenario: guardado correcto

- **DADO** un usuario autenticado y un destino existente que aún no es favorito,
- **CUANDO** activa “Guardar en favoritos”,
- **ENTONCES** Supabase crea exactamente una relación para ese usuario y destino,
- **Y** la tarjeta muestra el estado guardado,
- **Y** se anuncia un mensaje de éxito.

### RF-FAV-02: Quitar un destino

- Un usuario autenticado DEBE poder quitar un destino ya guardado desde el catálogo o Mis favoritos.
- La eliminación DEBE filtrar por el usuario de la sesión y el destino seleccionado.
- Si la operación falla, el destino DEBE conservar su estado anterior y la interfaz DEBE mostrar un error comprensible.
- Al quitarlo correctamente desde Mis favoritos, la tarjeta DEBE desaparecer de esa vista.

#### Escenario: eliminación correcta

- **DADO** un destino guardado por el usuario actual,
- **CUANDO** activa “Quitar de favoritos”,
- **ENTONCES** se elimina únicamente su relación correspondiente,
- **Y** la tarjeta deja de indicar que está guardado,
- **Y** se anuncia un mensaje de éxito.

### RF-FAV-03: Estado en cada tarjeta

- Cada `DestinationCard` DEBE indicar si el destino está guardado por la sesión actual.
- El control DEBE utilizar `aria-pressed="true"` cuando esté guardado y `aria-pressed="false"` cuando no lo esté.
- El nombre accesible DEBE incluir la acción y el nombre del destino.
- El estado NO DEBE depender únicamente del color o de la forma de un icono.
- Activar el control NO DEBE abrir el modal de detalle ni ejecutar la acción “Ver detalles”.

### RF-FAV-04: Vista Mis favoritos

- El sistema DEBE proporcionar una vista privada denominada **Mis favoritos** en `/favoritos`.
- La vista DEBE mostrar únicamente destinos relacionados con el usuario de la sesión.
- DEBE disponer de estados de restauración, carga, lista vacía, error con reintento y contenido cargado.
- La lista vacía DEBE ofrecer una acción para volver al catálogo.
- Las tarjetas DEBEN conservar la presentación y funciones públicas compatibles del catálogo.
- La vista NO DEBE alterar los filtros, búsqueda u ordenamiento del catálogo general.

#### Escenario: lista personal

- **DADO** un usuario con dos favoritos y una sesión válida,
- **CUANDO** abre `/favoritos`,
- **ENTONCES** la vista muestra esos dos destinos y ningún favorito perteneciente a otro usuario.

### RF-FAV-05: Inicio de sesión obligatorio

- Un visitante NO DEBE poder crear ni eliminar favoritos.
- Si intenta guardar un destino, el sistema DEBE explicar que necesita iniciar sesión y DEBE ofrecer o abrir el flujo de acceso existente.
- Mientras la sesión inicial sea indeterminada, la aplicación NO DEBE asumir que el visitante está desconectado ni enviar mutaciones.
- La acción intentada NO DEBE completarse automáticamente después del login sin una nueva confirmación del usuario.

#### Escenario: visitante intenta guardar

- **DADO** un visitante sin sesión,
- **CUANDO** activa el control de favorito,
- **ENTONCES** no se inserta ninguna fila,
- **Y** se muestra el diálogo de inicio de sesión con un mensaje explicativo.

### RF-FAV-06: Persistencia y restauración

- Los favoritos DEBEN persistirse en `public.favorites` de Supabase.
- Al restaurar una sesión, la aplicación DEBE consultar nuevamente los favoritos del usuario.
- Después de recargar, el estado de las tarjetas DEBE coincidir con las filas persistidas.
- No se DEBEN persistir favoritos privados en almacenamiento local propio.
- Si cambia el usuario o termina la sesión, la aplicación DEBE limpiar inmediatamente los favoritos en memoria del usuario anterior.

### RF-FAV-07: Prevención de duplicados

- La base de datos DEBE impedir más de una fila para la misma pareja `(user_id, destination_id)`.
- La protección DEBE implementarse mediante PK compuesta o restricción `UNIQUE`, no solo mediante comprobaciones del cliente.
- Un intento repetido o concurrente NO DEBE crear duplicados.
- Si la relación ya existe, el cliente DEBE sincronizar el estado guardado sin presentar un error técnico innecesario.

#### Escenario: doble solicitud

- **DADO** un usuario autenticado que envía dos solicitudes concurrentes para el mismo destino,
- **CUANDO** Supabase procesa ambas,
- **ENTONCES** existe como máximo una fila para esa pareja,
- **Y** la tarjeta termina en estado guardado.

### RF-FAV-08: Mensajes de éxito y error

- Guardar y quitar DEBEN producir mensajes específicos de éxito.
- Errores de red, sesión vencida, destino inexistente y errores desconocidos DEBEN traducirse a mensajes seguros en español.
- Los mensajes NO DEBEN revelar SQL, tokens, UUID ajenos ni detalles internos de Supabase.
- Los mensajes de éxito DEBEN anunciarse con una región de estado accesible.
- Los errores DEBEN anunciarse como alerta y ofrecer reintento cuando la operación pueda repetirse.
- Los mensajes NO DEBEN comunicarse únicamente mediante color.

### RF-FAV-09: Navegación privada

- Un usuario autenticado DEBE disponer de un enlace visible hacia Mis favoritos.
- Un visitante que navegue directamente a `/favoritos` NO DEBE ver datos privados y DEBE recibir una acción para iniciar sesión.
- La recarga directa de `/favoritos` DEBE esperar la restauración de sesión antes de decidir el acceso.
- La navegación NO DEBE romper `/cuenta` ni las rutas públicas existentes.

### RF-FAV-10: Preservación del catálogo y autenticación

- El cambio NO DEBE modificar el comportamiento de búsqueda, filtros, ordenamiento, selección de destinos o modal de detalle.
- El cambio NO DEBE alterar registro, confirmación, recuperación, actualización de contraseña ni cierre de sesión.
- La integración DEBE reutilizar el estado de sesión y el diálogo de autenticación existentes.
- Las tarjetas mock PUEDEN mostrarse sin Supabase, pero guardar favoritos DEBE requerir configuración válida, sesión y un destino existente en `public.destinations`.

## 3. Esquema obligatorio

### Tabla `public.favorites`

| Campo | Tipo | Requisitos |
|---|---|---|
| `user_id` | `uuid` | NOT NULL, FK a `auth.users(id)`, `ON DELETE CASCADE`. |
| `destination_id` | tipo exacto de `public.destinations.id` | NOT NULL, FK a `public.destinations(id)`, `ON DELETE CASCADE`. |
| `created_at` | `timestamptz` | NOT NULL, fecha UTC actual por defecto. |

La tabla DEBE declarar `PRIMARY KEY (user_id, destination_id)`. La migración DEBE validar previamente el tipo real de `public.destinations.id` y NO DEBE depender de conversiones de identificadores hechas por el frontend.

### Integridad referencial

- No se DEBE aceptar un `user_id` inexistente.
- No se DEBE aceptar un `destination_id` inexistente.
- Al eliminar la identidad Auth, sus favoritos DEBEN eliminarse en cascada.
- Al eliminar un destino, sus relaciones de favoritos DEBEN eliminarse en cascada.
- `created_at` NO DEBE ser editable desde la interfaz.

## 4. Requisitos de seguridad y RLS

### RS-FAV-01: RLS obligatoria

- `public.favorites` DEBE tener RLS habilitada.
- El rol `anon` NO DEBE disponer de una política que permita leer o mutar favoritos.
- El rol `authenticated` solo DEBE recibir los privilegios necesarios de lectura, inserción y eliminación.
- No se DEBE exponer `service_role` en el cliente.

### RS-FAV-02: Lectura propia

- La política de `SELECT` DEBE limitar filas mediante `USING ((select auth.uid()) = user_id)` o una condición equivalente.
- Un usuario NO DEBE poder consultar favoritos de otro usuario aunque conozca su UUID.

### RS-FAV-03: Inserción propia

- La política de `INSERT` DEBE utilizar `WITH CHECK ((select auth.uid()) = user_id)` o una condición equivalente.
- El cliente NO DEBE poder crear un favorito en nombre de otra identidad.
- La autorización NO DEBE depender de metadata editable del usuario.

### RS-FAV-04: Eliminación propia

- La política de `DELETE` DEBE limitar filas mediante `USING ((select auth.uid()) = user_id)` o una condición equivalente.
- Un usuario NO DEBE poder eliminar favoritos ajenos.
- No se DEBE habilitar `UPDATE`; para cambiar la relación se elimina o crea una fila.

#### Escenario: aislamiento entre usuarios

- **DADO** dos usuarios A y B con favoritos diferentes,
- **CUANDO** A intenta leer, insertar o eliminar usando el UUID de B,
- **ENTONCES** Supabase no devuelve ni modifica filas de B.

## 5. Requisitos no funcionales

### RNF-FAV-01: Accesibilidad

- Los controles DEBEN funcionar con teclado y conservar foco visible.
- `aria-pressed`, el nombre accesible y el estado visual DEBEN permanecer sincronizados.
- Carga, lista vacía, éxito y error DEBEN tener descripciones textuales.
- Los mensajes dinámicos DEBEN anunciarse sin mover el foco inesperadamente.
- El control DEBE mantener un área táctil suficiente.

### RNF-FAV-02: Responsividad y consistencia visual

- Catálogo y Mis favoritos DEBEN funcionar desde 320 px.
- La cuadrícula DEBE conservar los breakpoints actuales de una, dos y tres columnas.
- El control de favorito NO DEBE cubrir insignias, nombre, imagen ni acciones existentes.
- Los estilos DEBEN reutilizar Vanilla CSS y los tokens del proyecto.

### RNF-FAV-03: Rendimiento

- La carga inicial DEBE consultar únicamente los favoritos del usuario activo.
- Comprobar el estado de una tarjeta NO DEBE requerir una consulta individual por destino.
- La aplicación NO DEBE descargar todos los favoritos de todos los usuarios.
- Clics repetidos durante una solicitud NO DEBEN generar operaciones duplicadas.

### RNF-FAV-04: Mantenibilidad

- Las llamadas a `public.favorites` DEBEN permanecer fuera de componentes presentacionales.
- El estado de favoritos DEBE tener un único propietario compartido.
- La capa de UI DEBE depender de contratos estables y no de mensajes crudos de Supabase.
- Las políticas y migración DEBEN ser reproducibles desde el repositorio.

### RNF-FAV-05: Privacidad de sesión

- Al cerrar sesión NO DEBEN permanecer visibles IDs ni destinos favoritos del usuario anterior.
- Una respuesta tardía NO DEBE repoblar el estado después de logout o cambio de usuario.
- Los logs NO DEBEN incluir tokens ni datos privados innecesarios.

## 6. Criterios globales de aceptación

El cambio se considerará terminado únicamente cuando:

1. guardar y quitar favoritos funcione con una sesión real de Supabase;
2. el estado de todas las tarjetas se restaure correctamente después de recargar;
3. Mis favoritos muestre solo los destinos del usuario actual y cubra lista vacía, carga y error;
4. un visitante no pueda mutar datos y reciba el flujo de inicio de sesión;
5. la PK compuesta impida duplicados incluso con solicitudes concurrentes;
6. pruebas con dos usuarios demuestren el aislamiento completo de RLS;
7. los mensajes de éxito y error sean específicos, seguros y accesibles;
8. logout y cambio de usuario limpien el estado privado sin respuestas tardías;
9. búsqueda, filtros, ordenamiento, modal y autenticación conserven su comportamiento;
10. las pruebas automatizadas, `npm run lint` y `npm run build` finalicen correctamente.
