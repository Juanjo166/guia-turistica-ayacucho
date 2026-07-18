# Especificación: Planificador de Viaje

**Cambio**: `planificador-viaje`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)

---

## 1. Propósito

Definir el comportamiento observable, la persistencia y las restricciones de seguridad para que usuarios autenticados creen y gestionen itinerarios privados de uno, dos o tres días. Los términos **DEBE**, **NO DEBE** y **DEBERÁ** expresan requisitos obligatorios.

## 2. Requisitos funcionales

### RF-TRIP-01: Crear un itinerario

- Un usuario autenticado DEBE poder crear un itinerario con un nombre y una duración.
- La duración DEBE ser exactamente 1, 2 o 3 días.
- El nombre DEBE contener texto significativo después de eliminar espacios exteriores y DEBE respetar el límite definido por el contrato de datos.
- El plan DEBE quedar asociado al UUID de la sesión y persistirse en Supabase.
- Un plan nuevo PUEDE estar vacío.
- La interfaz DEBE mostrar confirmación accesible o un error comprensible.

#### Escenario: creación correcta

- **DADO** un usuario autenticado,
- **CUANDO** crea “Fin de semana cultural” con una duración de 2 días,
- **ENTONCES** Supabase guarda un plan propiedad de ese usuario,
- **Y** el editor presenta exactamente Día 1 y Día 2,
- **Y** el plan aparece en Mis viajes.

#### Escenario: duración inválida

- **DADO** un usuario autenticado,
- **CUANDO** intenta crear un plan de 0 o 4 días,
- **ENTONCES** el plan no se guarda,
- **Y** la interfaz identifica la duración válida,
- **Y** la base de datos también rechaza el valor si se omite la UI.

### RF-TRIP-02: Agregar un destino

- Un usuario autenticado DEBE poder agregar un destino existente a un itinerario propio.
- La operación DEBE indicar un día entre 1 y la duración del plan.
- El destino agregado DEBE colocarse al final del día elegido.
- El sistema NO DEBE mutar un plan ajeno aunque se conozca su identificador.
- La tarjeta o detalle del destino DEBE conservar sus acciones actuales.

#### Escenario: agregar al segundo día

- **DADO** un plan propio de 2 días y un destino que todavía no contiene,
- **CUANDO** el usuario agrega el destino al Día 2,
- **ENTONCES** se crea un elemento relacionado con ese plan y destino,
- **Y** su `day_number` es 2,
- **Y** ocupa la última posición del Día 2.

### RF-TRIP-03: Evitar destinos duplicados

- Un destino NO DEBE aparecer más de una vez dentro del mismo itinerario, aunque se intente asignarlo a días distintos.
- La garantía DEBE implementarse en la base de datos mediante `UNIQUE (trip_plan_id, destination_id)`.
- Solicitudes repetidas o concurrentes DEBEN producir como máximo un elemento.
- Un conflicto de duplicado DEBE sincronizar la UI y mostrar un mensaje útil, no un error técnico crudo.
- El mismo destino SÍ PUEDE pertenecer a itinerarios diferentes del mismo usuario.

#### Escenario: duplicado entre días

- **DADO** que Millpu ya está en el Día 1 de un plan,
- **CUANDO** el usuario intenta agregar Millpu al Día 2 del mismo plan,
- **ENTONCES** no se crea otra fila,
- **Y** el itinerario conserva una sola aparición de Millpu.

### RF-TRIP-04: Quitar un destino

- El propietario DEBE poder quitar cualquier destino de su itinerario.
- La eliminación DEBE afectar únicamente el elemento seleccionado.
- Las posiciones restantes del día DEBEN quedar normalizadas y conservar su orden relativo.
- La UI DEBE retirar el destino únicamente después de confirmación o DEBE revertir el estado si falla una actualización optimista.

#### Escenario: quitar y compactar

- **DADO** tres destinos ordenados en un día,
- **CUANDO** el usuario quita el segundo,
- **ENTONCES** quedan el primero y el tercero en ese orden,
- **Y** sus posiciones forman una secuencia válida sin colisiones.

### RF-TRIP-05: Asignar destinos a días

- Cada elemento DEBE pertenecer exactamente a un día válido de su plan.
- El propietario DEBE poder mover un destino de un día a otro.
- Moverlo DEBE compactar el día de origen y colocarlo en una posición válida del día de destino.
- La base de datos DEBE impedir que `day_number` sea menor que 1 o mayor que `trip_plans.days`.

#### Escenario: mover entre días

- **DADO** un plan de 3 días con un destino en el Día 1,
- **CUANDO** el usuario lo mueve al Día 3,
- **ENTONCES** el destino deja de aparecer en el Día 1,
- **Y** aparece exactamente una vez en el Día 3,
- **Y** ambos días conservan posiciones válidas.

### RF-TRIP-06: Ordenar manualmente

- El propietario DEBE poder cambiar manualmente el orden de los destinos dentro de cada día.
- La función DEBE ser operable con teclado y no depender exclusivamente de arrastrar y soltar.
- El orden DEBE persistir en Supabase y restaurarse después de recargar.
- Cada combinación `(trip_plan_id, day_number, position)` DEBE ser única.
- Un reordenamiento DEBE confirmarse de forma atómica para no dejar posiciones parciales o duplicadas.

#### Escenario: reordenar y recargar

- **DADO** tres destinos A, B y C en ese orden,
- **CUANDO** el usuario mueve C antes de A y guarda,
- **ENTONCES** el orden queda C, A, B,
- **Y** después de recargar se presenta C, A, B.

### RF-TRIP-07: Editar un itinerario

- El propietario DEBE poder editar el nombre, la duración, la distribución diaria y el orden de su plan.
- Aumentar la duración DEBE conservar los elementos existentes y añadir los días nuevos vacíos.
- Reducir la duración NO DEBE dejar elementos asignados a días inexistentes.
- Si hay elementos fuera del nuevo rango, la aplicación DEBE exigir su reasignación/eliminación o realizar una operación atómica explícitamente confirmada.
- Los cambios confirmados DEBEN actualizar `updated_at`.

#### Escenario: reducción bloqueada

- **DADO** un plan de 3 días con destinos en el Día 3,
- **CUANDO** el usuario intenta reducirlo a 2 días sin tratar esos destinos,
- **ENTONCES** la actualización no se guarda,
- **Y** la interfaz explica qué destinos requieren una decisión.

### RF-TRIP-08: Vista Mis viajes

- El sistema DEBE proporcionar una vista privada **Mis viajes** en `/mis-viajes`.
- La vista DEBE mostrar únicamente planes del usuario autenticado.
- Cada resumen DEBE identificar como mínimo nombre, duración y cantidad de destinos.
- La vista DEBE ofrecer acciones para crear, abrir/editar y eliminar planes.
- DEBE distinguir restauración de sesión, carga, lista vacía, error con reintento y contenido cargado.
- La lista vacía DEBE ofrecer una acción para crear el primer plan o volver al catálogo.

#### Escenario: aislamiento del listado

- **DADO** usuarios A y B con planes distintos,
- **CUANDO** A abre Mis viajes,
- **ENTONCES** solo aparecen planes propiedad de A,
- **Y** no se revela información de los planes de B.

### RF-TRIP-09: Eliminar un itinerario

- El propietario DEBE poder eliminar un plan desde Mis viajes o su editor.
- La interfaz DEBE solicitar confirmación explícita antes de eliminar.
- Cancelar la confirmación NO DEBE mutar datos.
- Confirmar DEBE eliminar la cabecera y todos sus elementos mediante cascada.
- El plan DEBE desaparecer de la UI únicamente después de una respuesta confirmada.

#### Escenario: eliminación confirmada

- **DADO** un plan propio con varios destinos,
- **CUANDO** el usuario confirma su eliminación,
- **ENTONCES** se elimina `trip_plans`,
- **Y** se eliminan sus filas de `trip_plan_items`,
- **Y** ningún otro plan o destino del catálogo se elimina.

### RF-TRIP-10: Inicio de sesión obligatorio

- Un visitante NO DEBE consultar, crear, editar ni eliminar itinerarios persistidos.
- Si intenta agregar un destino a un viaje, el sistema DEBE explicar que necesita iniciar sesión y ofrecer o abrir el flujo de acceso existente.
- Mientras la sesión inicial sea indeterminada, la aplicación NO DEBE enviar consultas privadas ni mutaciones.
- La acción intentada NO DEBE completarse automáticamente después del login sin una nueva confirmación del usuario.
- La recarga directa de una ruta privada DEBE esperar la restauración antes de decidir el acceso.

#### Escenario: visitante intenta planificar

- **DADO** un visitante sin sesión,
- **CUANDO** activa “Agregar al viaje”,
- **ENTONCES** no se crea ningún plan ni elemento,
- **Y** se presenta el inicio de sesión con una explicación.

### RF-TRIP-11: Persistencia y restauración

- Los planes DEBEN persistirse en `public.trip_plans` y sus destinos en `public.trip_plan_items`.
- Después de recargar, nombre, duración, asignación diaria y orden DEBEN coincidir con los datos confirmados.
- Los itinerarios privados NO DEBEN persistirse en almacenamiento local propio.
- Al cerrar sesión o cambiar de usuario, la aplicación DEBE limpiar planes, borradores y operaciones pendientes del usuario anterior.
- Una respuesta tardía NO DEBE repoblar el estado con datos de otra sesión.

### RF-TRIP-12: Preservación de funcionalidades actuales

- El cambio NO DEBE modificar el comportamiento de búsqueda, filtros, ordenamiento del catálogo, selección o detalle de destinos.
- El cambio NO DEBE alterar registro, login, confirmación, recuperación, perfil o cierre de sesión.
- El cambio NO DEBE modificar la persistencia, RLS ni comportamiento de favoritos y reseñas.
- La integración DEBE reutilizar la sesión y el diálogo de autenticación existentes.
- Activar **Agregar al viaje** NO DEBE abrir accidentalmente el detalle ni activar otro control.

## 3. Esquema obligatorio

### 3.1 Tabla `public.trip_plans`

| Campo | Tipo | Requisitos |
|---|---|---|
| `id` | `uuid` | PK, valor generado por defecto. |
| `user_id` | `uuid` | NOT NULL, FK a `auth.users(id)`, `ON DELETE CASCADE`. |
| `name` | `text` | NOT NULL, valor recortado, no vacío y longitud acotada. |
| `days` | `smallint` | NOT NULL, `CHECK (days IN (1, 2, 3))`. |
| `created_at` | `timestamptz` | NOT NULL, fecha UTC actual por defecto. |
| `updated_at` | `timestamptz` | NOT NULL, fecha UTC actual y actualización controlada. |

### 3.2 Tabla `public.trip_plan_items`

| Campo | Tipo | Requisitos |
|---|---|---|
| `id` | `uuid` | PK, valor generado por defecto. |
| `trip_plan_id` | `uuid` | NOT NULL, FK a `trip_plans(id)`, `ON DELETE CASCADE`. |
| `destination_id` | tipo exacto de `public.destinations.id` | NOT NULL, FK a `public.destinations(id)`. |
| `day_number` | `smallint` | NOT NULL, desde 1 hasta la duración del plan. |
| `position` | `integer` | NOT NULL, posición válida dentro del día. |
| `created_at` | `timestamptz` | NOT NULL, fecha UTC actual por defecto. |

La tabla DEBE declarar `UNIQUE (trip_plan_id, destination_id)` y `UNIQUE (trip_plan_id, day_number, position)`. La migración DEBE comprobar previamente el tipo real de `public.destinations.id`.

### 3.3 Integridad y operaciones atómicas

- No se DEBE aceptar un usuario, plan o destino inexistente.
- Un elemento NO DEBE referenciar un día superior a la duración del plan.
- Eliminar un plan DEBE eliminar sus elementos, no los destinos del catálogo.
- Eliminar un usuario DEBE eliminar sus planes y elementos asociados.
- La política ante eliminación de un destino DEBE impedir elementos huérfanos y quedar cubierta por pruebas.
- Agregar, quitar, cambiar de día y reordenar DEBEN conservar posiciones únicas y válidas aun con solicitudes concurrentes.

## 4. Requisitos de seguridad y RLS

### RS-TRIP-01: RLS obligatoria

- `public.trip_plans` y `public.trip_plan_items` DEBEN tener RLS habilitada.
- `anon` NO DEBE disponer de políticas para leer o mutar ninguna de las dos tablas.
- `authenticated` solo DEBE recibir los privilegios necesarios.
- `service_role` NO DEBE exponerse en el cliente.

### RS-TRIP-02: Propiedad de planes

- `SELECT`, `UPDATE` y `DELETE` sobre planes DEBEN restringirse mediante `(select auth.uid()) = user_id` o condición equivalente.
- `INSERT` DEBE usar `WITH CHECK` para exigir que `user_id` sea la identidad autenticada.
- Cambiar `user_id` para transferir un plan NO DEBE estar permitido.

### RS-TRIP-03: Propiedad derivada de elementos

- Leer o mutar un elemento DEBE requerir que su plan padre pertenezca a `(select auth.uid())`.
- `INSERT` y `UPDATE` DEBEN validar también el plan resultante mediante `WITH CHECK` o mecanismo equivalente.
- Conocer los UUID de un plan o elemento ajeno NO DEBE conceder acceso.

### RS-TRIP-04: Funciones transaccionales seguras

- Toda función/RPC usada para reordenar o validar reglas cruzadas DEBE comprobar explícitamente la sesión y la propiedad.
- Una función con `SECURITY DEFINER` DEBE fijar un `search_path` seguro y limitar sus permisos de ejecución.
- El cliente NO DEBE poder indicar un `user_id` ajeno para eludir RLS.

#### Escenario: intento cruzado

- **DADO** usuarios A y B y un plan propiedad de B,
- **CUANDO** A intenta leer, editar, agregar elementos, reordenar o eliminar ese plan,
- **ENTONCES** Supabase no devuelve ni modifica datos de B.

## 5. Requisitos no funcionales

### RNF-TRIP-01: Accesibilidad

- Todos los controles DEBEN ser operables con teclado y conservar foco visible.
- Orden y día DEBEN comunicarse textualmente, no solo mediante posición visual o color.
- Arrastrar y soltar, si existe, DEBE tener controles equivalentes de teclado.
- Carga, vacío, validación, éxito y error DEBEN anunciarse apropiadamente.
- Los diálogos de autenticación y eliminación DEBEN gestionar y restituir el foco.

### RNF-TRIP-02: Responsividad y consistencia visual

- Mis viajes y el editor DEBEN funcionar desde 320 px.
- Las secciones diarias y sus acciones NO DEBEN provocar desplazamiento horizontal obligatorio.
- Los controles táctiles DEBEN tener tamaño suficiente.
- Los estilos DEBEN reutilizar Vanilla CSS y los tokens del proyecto.

### RNF-TRIP-03: Rendimiento y concurrencia

- Listar Mis viajes DEBE consultar solo los planes del usuario activo.
- Cargar un plan NO DEBE consultar individualmente cada destino.
- Las mutaciones repetidas mientras una operación está pendiente NO DEBEN producir duplicados o órdenes corruptos.
- El reordenamiento DEBE enviarse y confirmarse como una unidad coherente.
- La UI DEBE reconciliarse con la fuente de verdad después de conflictos.

### RNF-TRIP-04: Mantenibilidad

- Las consultas a las tablas de viajes DEBEN permanecer fuera de componentes presentacionales.
- El estado de planes DEBE tener un propietario claramente definido.
- La UI DEBE consumir contratos normalizados y no mensajes crudos de Supabase.
- Migraciones, políticas y funciones DEBEN ser reproducibles desde el repositorio.

### RNF-TRIP-05: Privacidad de sesión

- Tras logout NO DEBEN permanecer visibles nombres, destinos ni borradores del usuario anterior.
- Un cambio de usuario DEBE invalidar cargas y mutaciones anteriores.
- Los logs NO DEBEN incluir tokens ni contenido privado innecesario.
- Errores visibles NO DEBEN revelar SQL, UUID ajenos o detalles internos.

## 6. Criterios globales de aceptación

El cambio se considerará terminado únicamente cuando:

1. un usuario cree planes de 1, 2 o 3 días con una sesión real de Supabase;
2. pueda agregar, quitar, distribuir y ordenar destinos, conservando el resultado tras recargar;
3. la base de datos impida destinos duplicados, días inválidos y posiciones incompatibles;
4. Mis viajes muestre solo planes propios y cubra carga, vacío y error;
5. editar nombre/duración y eliminar un plan funcione con confirmaciones y cascadas correctas;
6. visitantes no puedan consultar ni mutar itinerarios;
7. pruebas con dos usuarios demuestren aislamiento completo de RLS, incluidas las RPC;
8. logout, cambio de usuario y respuestas tardías no filtren datos privados;
9. ordenamiento y gestión sean accesibles por teclado y responsive desde 320 px;
10. catálogo, búsqueda, filtros, detalle, autenticación, favoritos y reseñas conserven su comportamiento;
11. las pruebas automatizadas, `npm run lint` y `npm run build` finalicen correctamente.
