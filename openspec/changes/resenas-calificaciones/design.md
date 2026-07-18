# Diseño: Reseñas y Calificaciones

**Cambio**: `resenas-calificaciones`  
**Estado**: Diseño propuesto  
**Stack**: React 19, Vite, JavaScript, Vanilla CSS y Supabase

---

## 1. Decisiones arquitectónicas

### 1.1 Supabase como fuente de verdad

Las reseñas creadas por usuarios se persistirán exclusivamente en Supabase. No se guardarán mutaciones en `localStorage` ni se añadirán reseñas nuevas al mock. La interfaz podrá conservar datos en memoria durante la sesión, pero siempre se sincronizará con `public.reviews`.

Las reseñas embebidas actualmente en destinos mock son contenido de demostración heredado. Cuando Supabase esté disponible, la lista, el promedio y la cantidad de reseñas reales se obtendrán únicamente de `public.reviews`, evitando combinar cantidades históricas que no tienen un autor válido en `auth.users`. Si Supabase no está configurado, el contenido mock podrá seguir mostrándose como fallback de solo lectura para mantener intacto el catálogo.

### 1.2 Una reseña por usuario y destino

`public.reviews` relacionará un usuario con un destino. Cada fila tendrá un UUID propio para facilitar operaciones y renderizado, pero la pareja `(user_id, destination_id)` será única.

```text
auth.users 1 ───────── N public.reviews N ───────── 1 public.destinations
       id                    id                              id (text)
                             user_id
                             destination_id
                             rating
                             comment
```

La restricción única resolverá solicitudes concurrentes y será la autoridad definitiva. La interfaz no presentará un segundo formulario de creación cuando ya exista una reseña propia; mostrará el contenido con una acción de edición.

### 1.3 Validación en dos capas

El frontend ofrecerá retroalimentación inmediata, pero la base de datos repetirá las restricciones críticas:

- `rating` será un entero entre 1 y 5;
- `comment` será obligatorio y `btrim(comment)` no podrá quedar vacío;
- se propone un máximo de 1,000 caracteres para mantener legibilidad y controlar payloads;
- `user_id` y `destination_id` serán obligatorios y deberán existir;
- `(user_id, destination_id)` será único.

No se confiará en IDs de usuario, métricas ni fechas calculadas por el cliente.

### 1.4 Autorización mediante RLS

La lectura será pública para `anon` y `authenticated`. Las mutaciones solo estarán disponibles para usuarios autenticados y se separarán por operación:

- `SELECT`: lectura pública;
- `INSERT`: `WITH CHECK` exige que `user_id` coincida con `(select auth.uid())`;
- `UPDATE`: `USING` y `WITH CHECK` exigen propiedad antes y después del cambio;
- `DELETE`: `USING` exige propiedad;
- el cliente nunca utilizará `service_role`.

El frontend podrá ocultar acciones ajenas, pero esa presentación no sustituirá la autorización de Supabase.

### 1.5 Métricas derivadas

El promedio y la cantidad se derivarán de las filas persistidas, no de valores suministrados por el navegador. La implementación podrá exponer una vista pública `public.destination_review_stats`, creada con semántica de invocador cuando la versión de PostgreSQL lo permita, que agrupe por destino:

```sql
select
  destination_id,
  count(*)::integer as reviews_count,
  round(avg(rating)::numeric, 1) as average_rating
from public.reviews
group by destination_id;
```

La consulta del detalle combinará la lista ordenada y las métricas del destino. Si no existen reseñas, el total será `0` y el promedio se representará como `null` o “Sin calificaciones”, nunca como cero estrellas calificadas.

Después de crear, editar o eliminar se volverán a obtener lista y métricas, o se actualizarán localmente y se reconciliarán con Supabase. La base de datos seguirá siendo la fuente de verdad.

### 1.6 Servicio de reseñas

`src/api/reviewService.js` encapsulará el acceso a Supabase y ofrecerá contratos estables, por ejemplo:

- `fetchReviews(destinationId)`;
- `fetchReviewStats(destinationId)`;
- `fetchOwnReview({ userId, destinationId })`;
- `createReview({ userId, destinationId, rating, comment })`;
- `updateReview({ reviewId, userId, rating, comment })`;
- `deleteReview({ reviewId, userId })`.

Todas las mutaciones incluirán filtros de propiedad explícitos además de RLS. Los componentes no llamarán directamente a Supabase ni mostrarán mensajes crudos del servicio.

### 1.7 Estado por destino y respuestas tardías

El detalle tendrá un propietario de estado para la sesión/destino activo:

```text
reviews
stats { averageRating, reviewCount }
ownReview
loading
submitting
deleting
error
notice
```

Al cambiar de destino se invalidará la solicitud anterior. Al cambiar o cerrar sesión se limpiará `ownReview` y cualquier formulario privado, pero la lista pública podrá recargarse. Las respuestas tardías se asociarán al destino y usuario que iniciaron la solicitud para no contaminar otro modal o sesión.

### 1.8 Formulario y estrellas

El formulario aparecerá en el detalle del destino. Para usuarios autenticados sin reseña propia estará en modo creación; con una reseña existente, la acción “Editar” abrirá el mismo formulario precargado.

El selector de estrellas se implementará como un grupo accesible de radios o controles equivalentes con valores enteros 1–5. Debe permitir teclado, foco visible y nombre textual, por ejemplo “4 de 5 estrellas”. El color o el icono no serán el único indicador.

El comentario utilizará un `<textarea>` etiquetado, indicador de caracteres y errores asociados mediante `aria-describedby`. Mientras se envía una mutación, se bloqueará el envío duplicado sin bloquear innecesariamente la lectura del resto del detalle.

### 1.9 Lista y propiedad visible

Las reseñas públicas se mostrarán como artículos dentro del detalle, ordenadas por `updated_at` o `created_at` descendente. Cada elemento incluirá:

- calificación textual y visual;
- comentario;
- fecha de publicación o actualización;
- indicación neutral del autor sin exponer correo ni metadata privada;
- acciones “Editar” y “Eliminar” solo cuando `review.user_id` coincida con la sesión.

El borrado requerirá confirmación explícita. La reseña y sus métricas cambiarán en pantalla únicamente después de que Supabase confirme la eliminación.

### 1.10 Visitantes

Un visitante podrá leer reseñas y métricas. Si intenta publicar:

1. no se enviará ninguna mutación;
2. se mostrará un mensaje que explique que necesita iniciar sesión;
3. se abrirá u ofrecerá el `AuthDialog` existente;
4. la reseña no se publicará automáticamente tras autenticar.

Mientras la sesión se restaura, el sistema no asumirá que el usuario es visitante ni habilitará prematuramente una mutación.

## 2. Flujo de datos

### Lectura pública

```text
Abrir detalle del destino
        ↓
reviewService consulta reviews + métricas por destination_id
        ↓
Supabase aplica RLS de SELECT público
        ↓
Lista ordenada + promedio + total
        ↓
Render del detalle y detección de reseña propia si existe sesión
```

### Crear o editar

```text
Validar sesión, rating y comment
        ↓
marcar formulario pendiente
        ↓
INSERT o UPDATE en public.reviews
        ↓
RLS + CHECK + UNIQUE
  ├─ éxito → recargar lista/métricas + mensaje de éxito
  └─ error → conservar formulario + mensaje seguro + posible reintento
```

### Eliminar

```text
Acción sobre reseña propia
        ↓
confirmación explícita
        ↓
DELETE filtrado por id y user_id
        ↓
RLS verifica propiedad
  ├─ éxito → recargar lista/métricas + mensaje de éxito
  └─ error → conservar reseña + mensaje seguro
```

## 3. Modelo de datos

### Tabla `public.reviews`

| Columna | Tipo | Restricciones | Uso |
|---|---|---|---|
| `id` | `uuid` | PK, default generado por Supabase/PostgreSQL | Identidad estable de la reseña. |
| `user_id` | `uuid` | NOT NULL, FK a `auth.users(id)`, `ON DELETE CASCADE` | Autor propietario. |
| `destination_id` | `text` | NOT NULL, FK a `public.destinations(id)`, `ON DELETE CASCADE` | Destino reseñado. |
| `rating` | `smallint` | NOT NULL, CHECK 1–5 | Calificación entera. |
| `comment` | `text` | NOT NULL, texto recortado no vacío, máximo propuesto de 1,000 caracteres | Opinión del usuario. |
| `created_at` | `timestamptz` | NOT NULL, UTC actual por defecto | Fecha de publicación. |
| `updated_at` | `timestamptz` | NOT NULL, UTC actual y actualización controlada | Última edición. |

Restricciones e índices:

- `UNIQUE (user_id, destination_id)`;
- índice por `(destination_id, updated_at desc)` para la lista pública;
- índice de soporte por `user_id` si no queda cubierto por el índice único;
- trigger controlado para mantener `updated_at` sin confiar en el cliente.

### Integridad referencial

- Eliminar un usuario elimina sus reseñas.
- Eliminar un destino elimina todas sus reseñas.
- El usuario no puede cambiar `user_id`, `destination_id`, `created_at` ni `updated_at` desde el formulario.
- Solo `rating` y `comment` son editables por el autor.

## 4. Políticas y privilegios RLS

| Operación | Rol | Condición |
|---|---|---|
| `SELECT` | `anon`, `authenticated` | `USING (true)` |
| `INSERT` | `authenticated` | `WITH CHECK ((select auth.uid()) = user_id)` |
| `UPDATE` | `authenticated` | `USING ((select auth.uid()) = user_id)` y `WITH CHECK ((select auth.uid()) = user_id)` |
| `DELETE` | `authenticated` | `USING ((select auth.uid()) = user_id)` |
| Mutaciones | `anon` | No permitidas. |

Los grants de tabla/columna se limitarán a lo necesario. La lectura pública no implicará acceso a `auth.users`; nunca se unirán correos o metadata privada en una consulta pública.

## 5. Mensajes y errores

| Situación | Mensaje esperado |
|---|---|
| Publicación correcta | “Publicamos tu reseña.” |
| Edición correcta | “Actualizamos tu reseña.” |
| Eliminación correcta | “Eliminamos tu reseña.” |
| Visitante | “Inicia sesión para publicar una reseña.” |
| Calificación ausente | “Selecciona una calificación de 1 a 5 estrellas.” |
| Comentario vacío | “Escribe un comentario antes de publicar.” |
| Reseña duplicada | “Ya publicaste una reseña para este destino. Puedes editarla.” |
| Sesión vencida | “Tu sesión terminó. Inicia sesión nuevamente.” |
| Red o servicio | “No pudimos guardar tu reseña. Inténtalo nuevamente.” |
| Error desconocido | “Ocurrió un problema con tu reseña.” |

Los éxitos se anunciarán con `role="status"` o `aria-live="polite"`; los errores con `role="alert"`. No se expondrán SQL, tokens, UUID ajenos ni mensajes internos de Supabase.

## 6. Accesibilidad y responsividad

- El selector de estrellas funcionará con teclado y lector de pantalla.
- Toda calificación tendrá alternativa textual “N de 5 estrellas”.
- Formulario, errores y contador de caracteres estarán correctamente etiquetados.
- La edición y eliminación no dependerán solo de iconos.
- La confirmación de borrado será accesible y devolverá el foco de forma predecible.
- Carga, lista vacía, éxito y error tendrán texto comprensible.
- El detalle seguirá siendo utilizable desde 320 px sin desbordamiento horizontal.
- Los estilos reutilizarán los tokens y patrones existentes.

## 7. Límites de integración

- No se cambiarán búsqueda, filtros, ordenamiento ni selección del catálogo.
- No se cambiarán los contratos ni estados de favoritos.
- No se modificarán registro, login, recuperación, perfil o cierre de sesión salvo para invocar el acceso existente.
- El modal conservará cierre, backdrop, navegación y restitución de foco actuales.
- Las reseñas mock no se convertirán automáticamente en filas porque no poseen un autor válido de `auth.users`.
- No se incorporará una librería nueva de estado o formularios sin una necesidad independiente.

## 8. Estrategia de verificación

1. Aplicar la migración después de `public.destinations` en un proyecto Supabase de prueba.
2. Verificar FKs, cascadas, rango, comentario obligatorio, unicidad e índices.
3. Probar lectura como `anon` y con dos usuarios autenticados.
4. Confirmar que cada usuario solo actualiza o elimina su propia reseña.
5. Confirmar que intentos de suplantación por `user_id` fallan.
6. Verificar creación, edición, borrado y recalculado de métricas.
7. Probar destino sin reseñas, una reseña y múltiples reseñas.
8. Simular duplicados, respuestas tardías, sesión vencida y fallos de red.
9. Auditar teclado, lector de pantalla básico y responsive desde 320 px.
10. Ejecutar pruebas automatizadas, `npm run lint` y `npm run build`.
