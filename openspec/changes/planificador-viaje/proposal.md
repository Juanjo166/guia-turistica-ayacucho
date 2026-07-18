# Propuesta de Cambio: Planificador de Viaje

**Identificador**: `planificador-viaje`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-15  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Incorporar un planificador privado para que una persona autenticada pueda crear itinerarios de uno, dos o tres días, agregar destinos del catálogo, distribuirlos entre los días y definir manualmente su orden de visita. Los planes se guardarán en Supabase y podrán consultarse, editarse y eliminarse desde una vista protegida denominada **Mis viajes**.

La persistencia utilizará `public.trip_plans` como cabecera del itinerario y `public.trip_plan_items` como detalle ordenado. Ambas tablas estarán protegidas mediante Row Level Security (RLS), de forma que cada usuario solo pueda gestionar sus propios planes. La base de datos impedirá repetir un destino dentro del mismo itinerario.

## 2. Motivación

El catálogo permite descubrir destinos, consultar sus detalles y conservar favoritos, pero todavía obliga al viajero a organizar por separado qué lugares visitará, en qué día y en qué secuencia. Esta fragmentación dificulta convertir el descubrimiento en un plan concreto.

La nueva capacidad permitirá:

- convertir destinos del catálogo en un itinerario personal;
- organizar viajes cortos de uno a tres días;
- ajustar el día y el orden de visita según las preferencias del usuario;
- recuperar y modificar los planes desde cualquier dispositivo con sesión válida;
- mantener los itinerarios privados y aislados mediante reglas de Supabase.

## 3. Objetivo

Permitir que cada usuario autenticado cree y gestione itinerarios privados de uno, dos o tres días, con destinos únicos, asignación diaria y orden manual persistente, sin modificar el comportamiento actual del catálogo, detalle, búsqueda, filtros, favoritos, reseñas o autenticación.

## 4. Alcance

### Incluido

1. Creación de itinerarios con nombre y duración de uno, dos o tres días.
2. Acción para agregar destinos del catálogo o su detalle a un itinerario propio.
3. Acción para quitar destinos de un itinerario.
4. Asignación y reasignación de cada destino a un día válido del plan.
5. Ordenamiento manual de destinos dentro de cada día.
6. Prevención de destinos duplicados dentro del mismo itinerario.
7. Persistencia en Supabase mediante `public.trip_plans` y `public.trip_plan_items`.
8. RLS para lectura y mutaciones exclusivas del propietario.
9. Vista protegida **Mis viajes** para listar los itinerarios propios.
10. Apertura, edición y eliminación de itinerarios existentes.
11. Estados de restauración, carga, vacío, guardado, eliminación y error.
12. Mensajes accesibles de éxito, error y validación.
13. Limpieza de datos privados al cerrar sesión o cambiar de usuario.
14. Pruebas automatizadas, verificación real de integridad/RLS y revisión responsive y accesible.

### Fuera de alcance

- Itinerarios públicos, compartidos o colaborativos.
- Invitaciones, enlaces compartibles o edición simultánea.
- Reservas, pagos, compra de entradas o contratación de tours.
- Optimización automática de rutas, distancias o tiempos de traslado.
- Integración con APIs cartográficas comerciales.
- Más de tres días por itinerario.
- Horarios, presupuesto, alojamiento, transporte, notas o listas de equipaje.
- Duplicar, importar, exportar o imprimir itinerarios.
- Planes anónimos persistidos en almacenamiento local.
- Recomendaciones automáticas basadas en favoritos o reseñas.
- Rediseño de catálogo, búsqueda, filtros, ordenamiento, detalle, autenticación, favoritos o reseñas.

## 5. Historias de usuario

- **US-TRIP-01 — Crear plan**: Como usuario autenticado, quiero crear un viaje de uno, dos o tres días para organizar una visita a Ayacucho.
- **US-TRIP-02 — Agregar destino**: Como usuario, quiero agregar destinos del catálogo a mi itinerario para reunir los lugares que visitaré.
- **US-TRIP-03 — Quitar destino**: Como usuario, quiero retirar un destino cuando ya no forme parte de mi viaje.
- **US-TRIP-04 — Distribuir por día**: Como usuario, quiero asignar cada destino a un día del viaje para estructurar mi recorrido.
- **US-TRIP-05 — Ordenar**: Como usuario, quiero cambiar manualmente la secuencia de los destinos de cada día.
- **US-TRIP-06 — Consultar planes**: Como usuario, quiero ver mis itinerarios guardados desde Mis viajes.
- **US-TRIP-07 — Editar**: Como usuario, quiero modificar el nombre, la duración y la organización de un itinerario propio.
- **US-TRIP-08 — Eliminar**: Como usuario, quiero eliminar un itinerario que ya no necesito.
- **US-TRIP-09 — Acceso requerido**: Como visitante, quiero recibir una explicación y acceso al inicio de sesión cuando intente planificar.

## 6. Impacto esperado

### Base de datos

- Nueva tabla `public.trip_plans` relacionada con `auth.users(id)`.
- Nueva tabla `public.trip_plan_items` relacionada con `trip_plans` y `destinations`.
- Restricción de duración a los valores 1, 2 o 3.
- Restricción única `(trip_plan_id, destination_id)` para impedir duplicados.
- Posición ordenada por día y restricción única `(trip_plan_id, day_number, position)`.
- Cascadas al eliminar un plan, usuario o destino, según el contrato de diseño.
- RLS en ambas tablas con autorización derivada del propietario del plan.

### Frontend

- Servicio de datos para operaciones sobre planes y sus elementos.
- Estado de edición de un itinerario vinculado a la sesión actual.
- Acciones de planificación integradas sin interferir con las acciones existentes.
- Editor de itinerario con secciones por día, reasignación y ordenamiento manual.
- Vista privada `/mis-viajes` con lista, estados y acciones de gestión.
- Mensajes accesibles y confirmación antes de eliminar un plan completo.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Acceso a itinerarios ajenos | RLS por `user_id` en planes y por pertenencia del plan en elementos; pruebas con dos usuarios. |
| Destinos duplicados por concurrencia | Restricción única `(trip_plan_id, destination_id)` y tratamiento idempotente del conflicto. |
| Posiciones repetidas o inconsistentes | Restricción única por plan, día y posición; reordenamiento atómico o transaccional. |
| Un elemento queda asignado a un día mayor que la duración | Validación en UI y garantía en base de datos mediante trigger o función transaccional. |
| Reducir la duración deja elementos fuera de rango | Exigir reasignación/eliminación previa o realizar una operación atómica explícita. |
| Respuestas tardías muestran datos de otro usuario | Invalidar solicitudes y limpiar estado al cambiar o cerrar sesión. |
| Eliminar un plan por error | Confirmación explícita y eliminación en cascada solo después de confirmar. |
| Integración rompe acciones actuales de las tarjetas | Controles independientes, propagación de eventos controlada y pruebas de regresión. |

## 8. Criterios de éxito

1. Un usuario autenticado crea planes de exactamente uno, dos o tres días.
2. Puede agregar, quitar, asignar y reordenar destinos, y los cambios persisten tras recargar.
3. Un mismo destino aparece como máximo una vez en cada itinerario.
4. Mis viajes muestra exclusivamente los planes de la sesión actual.
5. El propietario puede editar y eliminar sus itinerarios.
6. Un visitante no puede leer ni mutar planes y recibe el flujo de inicio de sesión.
7. RLS impide leer, crear, editar o eliminar datos pertenecientes a otro usuario.
8. La base de datos conserva duración, día, orden e integridad referencial válidos.
9. Los estados de carga, vacío, éxito y error son comprensibles y accesibles.
10. Catálogo, búsqueda, filtros, detalle, autenticación, favoritos y reseñas mantienen su comportamiento actual.
11. Las pruebas previstas, lint y build finalizan correctamente durante la implementación futura.
