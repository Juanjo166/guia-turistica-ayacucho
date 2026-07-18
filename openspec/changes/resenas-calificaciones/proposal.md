# Propuesta de Cambio: Reseñas y Calificaciones

**Identificador**: `resenas-calificaciones`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-15  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Incorporar reseñas y calificaciones persistentes para que cada usuario autenticado pueda publicar una opinión sobre un destino, asignarle entre una y cinco estrellas y posteriormente editarla o eliminarla. Las reseñas serán visibles públicamente en el detalle del destino junto con el promedio de calificación y la cantidad total de opiniones.

La información se almacenará en Supabase mediante una tabla `public.reviews` relacionada con `auth.users` y `public.destinations`. La base de datos impedirá más de una reseña por usuario y destino, y Row Level Security (RLS) permitirá lectura pública mientras reserva la creación, edición y eliminación al propietario autenticado.

## 2. Motivación

El detalle de cada destino presenta información turística y reseñas mock, pero no permite que la comunidad autenticada aporte experiencias reales ni que estas persistan. Tampoco existe una fuente de verdad para calcular métricas a partir de opiniones verificables.

La nueva capacidad permitirá:

- recopilar experiencias reales asociadas a usuarios autenticados;
- ofrecer una señal cuantitativa actualizada mediante promedio y total de reseñas;
- dar al autor control sobre su propio contenido;
- mantener las opiniones disponibles después de recargas y entre dispositivos;
- proteger las mutaciones mediante reglas aplicadas en Supabase.

## 3. Objetivo

Permitir la publicación y gestión segura de una única reseña por usuario y destino, con calificación de una a cinco estrellas, comentario obligatorio, métricas derivadas de los registros persistidos y mensajes accesibles de éxito o error, sin alterar las funciones actuales del catálogo, favoritos o autenticación.

## 4. Alcance

### Incluido

1. Formulario de reseña dentro del detalle de cada destino para usuarios autenticados.
2. Selector accesible de calificación entera entre una y cinco estrellas.
3. Comentario de texto obligatorio y validado.
4. Creación, edición y eliminación de la reseña propia.
5. Lectura pública de las reseñas de cada destino.
6. Promedio de calificación calculado a partir de reseñas persistidas.
7. Cantidad total de reseñas calculada a partir de reseñas persistidas.
8. Una sola reseña por pareja usuario-destino, garantizada por la base de datos.
9. Tabla `public.reviews` con relaciones hacia `auth.users` y `public.destinations`.
10. RLS con lectura pública y mutaciones restringidas al propietario.
11. Estados de carga, envío, edición, eliminación, vacío y error.
12. Mensajes accesibles de éxito y error para todas las mutaciones.
13. Actualización de la lista y las métricas después de una mutación confirmada.
14. Pruebas automatizadas, verificación real de RLS y revisión responsive/accesible.

### Fuera de alcance

- Responder reseñas o crear hilos de conversación.
- Reacciones, votos útiles, denuncias o moderación administrativa.
- Adjuntar imágenes o videos a una reseña.
- Calificaciones con fracciones o criterios separados.
- Más de una reseña del mismo usuario para un destino.
- Reseñas anónimas o mutaciones persistidas localmente.
- Mostrar correos electrónicos, tokens u otros datos privados del autor.
- Notificaciones por correo o push.
- Recomendaciones automáticas basadas en calificaciones.
- Rediseño general del catálogo, modal, favoritos o autenticación.

## 5. Historias de usuario

- **US-REV-01 — Consultar**: Como visitante, quiero leer las reseñas y métricas de un destino para tomar una decisión informada.
- **US-REV-02 — Publicar**: Como usuario autenticado, quiero calificar y comentar un destino que conozco.
- **US-REV-03 — Evitar duplicados**: Como usuario, quiero reconocer que ya publiqué una reseña y editarla en lugar de crear otra.
- **US-REV-04 — Editar**: Como autor, quiero corregir la calificación o el comentario de mi reseña.
- **US-REV-05 — Eliminar**: Como autor, quiero retirar mi reseña.
- **US-REV-06 — Confirmación**: Como usuario, quiero saber si una operación terminó correctamente o requiere reintento.
- **US-REV-07 — Acceso requerido**: Como visitante, quiero recibir una explicación y acceso al inicio de sesión cuando intente publicar.

## 6. Impacto esperado

### Base de datos

- Nueva tabla `public.reviews`.
- Relaciones con eliminación en cascada hacia `auth.users(id)` y `public.destinations(id)`.
- Restricción única `(user_id, destination_id)`.
- Validaciones de rango para `rating` y contenido no vacío para `comment`.
- Políticas RLS de lectura pública y de `INSERT`, `UPDATE` y `DELETE` para el propietario autenticado.
- Mecanismo reproducible para obtener promedio y cantidad por destino desde datos persistidos.

### Frontend

- Servicio de reseñas aislado de los componentes presentacionales.
- Estado de reseñas y métricas por destino.
- Formulario accesible para crear o editar la reseña propia.
- Controles de edición y eliminación visibles únicamente para la reseña propia.
- Lista pública de reseñas integrada en `DestinationDetailModal`.
- Métricas y mensajes actualizados después de operaciones confirmadas.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Un usuario modifica la reseña de otro | RLS basada en `(select auth.uid()) = user_id` para `UPDATE` y `DELETE`, verificada con dos usuarios. |
| Reseñas duplicadas por concurrencia | Restricción `UNIQUE (user_id, destination_id)` como defensa definitiva. |
| Calificaciones fuera del rango | `CHECK (rating between 1 and 5)` además de validación de interfaz. |
| Comentarios vacíos o compuestos por espacios | Validación de `btrim(comment)` en cliente y base de datos. |
| Métricas desactualizadas | Recalcular desde filas persistidas después de cada mutación confirmada. |
| Valores mock mezclados con reseñas reales | Considerar las métricas de `public.reviews` como fuente de verdad; los datos heredados solo podrán actuar como fallback de presentación cuando Supabase no esté disponible. |
| Exposición de datos privados del autor | No consultar ni mostrar correos, tokens o metadata privada; exponer únicamente datos necesarios para la reseña. |
| Pérdida accidental al eliminar | Solicitar confirmación explícita y retirar el contenido solo tras confirmar el `DELETE`. |
| Regresión en catálogo, favoritos o autenticación | Integración acotada al detalle y pruebas de regresión de los flujos actuales. |

## 8. Criterios de éxito

1. Cualquier visitante puede leer reseñas, promedio y cantidad de un destino.
2. Un usuario autenticado puede publicar una reseña válida.
3. Calificaciones fuera de 1–5 y comentarios vacíos son rechazados.
4. Un usuario puede editar o eliminar únicamente su propia reseña.
5. La base de datos impide una segunda reseña para la misma pareja usuario-destino.
6. Lista, promedio y total se actualizan después de crear, editar o eliminar.
7. Visitantes no envían mutaciones y reciben una invitación a iniciar sesión.
8. Todas las operaciones muestran mensajes seguros y accesibles de éxito o error.
9. Pruebas con dos usuarios demuestran el aislamiento de RLS.
10. Catálogo, búsqueda, filtros, ordenamiento, detalle, favoritos y autenticación mantienen su comportamiento actual.
11. Las pruebas automatizadas, lint y build finalizan correctamente durante la implementación futura.
