# Especificación: Reseñas y Calificaciones

**Cambio**: `resenas-calificaciones`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)  

---

## 1. Propósito

Definir el comportamiento observable, la persistencia, las métricas y las restricciones de seguridad para que usuarios autenticados publiquen y gestionen una única reseña por destino, mientras cualquier visitante pueda leer reseñas y calificaciones. Los términos **DEBE**, **NO DEBE** y **DEBERÁ** expresan requisitos obligatorios.

## 2. Requisitos funcionales

### RF-REV-01: Lectura pública

- Cualquier visitante DEBE poder leer las reseñas persistidas de un destino sin iniciar sesión.
- Las reseñas DEBEN mostrarse dentro del detalle del destino correspondiente.
- La lista DEBE disponer de estados de carga, contenido, vacío y error con reintento.
- Cada reseña DEBE mostrar su calificación, comentario y fecha relevante.
- La interfaz NO DEBE exponer correo, tokens ni metadata privada de `auth.users`.

#### Escenario: visitante consulta reseñas

- **DADO** un destino con reseñas persistidas y un visitante sin sesión,
- **CUANDO** abre el detalle,
- **ENTONCES** puede leer todas las reseñas públicas de ese destino,
- **Y** no recibe controles para editar o eliminar contenido ajeno.

### RF-REV-02: Publicar una reseña

- Un usuario autenticado DEBE poder publicar una reseña para un destino existente.
- La reseña DEBE persistir `user_id`, `destination_id`, `rating` y `comment` en Supabase.
- El formulario DEBE validar sus campos antes de enviar.
- La interfaz DEBE incorporar la reseña a la lista únicamente después de confirmación o revertir cualquier actualización optimista fallida.
- Una publicación correcta DEBE producir un mensaje accesible de éxito.

#### Escenario: publicación correcta

- **DADO** un usuario autenticado que todavía no reseñó un destino,
- **CUANDO** selecciona una calificación válida, escribe un comentario válido y publica,
- **ENTONCES** Supabase crea exactamente una reseña asociada a ese usuario y destino,
- **Y** la lista y las métricas reflejan la nueva fila,
- **Y** se anuncia la confirmación.

### RF-REV-03: Calificación de una a cinco estrellas

- `rating` DEBE ser un número entero entre 1 y 5 inclusive.
- La UI y la base de datos DEBEN rechazar valores ausentes, fraccionarios, menores que 1 o mayores que 5.
- El selector DEBE comunicar textualmente “N de 5 estrellas”.
- El estado NO DEBE depender únicamente del color o del icono de una estrella.

### RF-REV-04: Comentario obligatorio

- `comment` DEBE ser texto obligatorio.
- Un valor vacío o compuesto únicamente por espacios NO DEBE aceptarse.
- El comentario DEBE almacenarse recortado o validarse según su versión recortada.
- La implementación DEBE definir y aplicar el mismo límite máximo en cliente y base de datos; el diseño propone 1,000 caracteres.
- Un error de validación DEBE asociarse al campo sin borrar el contenido escrito.

### RF-REV-05: Una reseña por usuario y destino

- Un usuario NO DEBE tener más de una reseña para el mismo destino.
- La regla DEBE imponerse mediante `UNIQUE (user_id, destination_id)` o restricción equivalente en la base de datos.
- La interfaz DEBE ofrecer edición de la reseña existente en lugar de un segundo formulario de creación.
- Solicitudes simultáneas NO DEBEN producir filas duplicadas.
- Un conflicto de unicidad DEBE traducirse a un mensaje comprensible sin exponer detalles SQL.

#### Escenario: intento duplicado

- **DADO** que un usuario ya reseñó un destino,
- **CUANDO** intenta crear otra reseña para la misma pareja,
- **ENTONCES** Supabase rechaza la duplicación,
- **Y** la reseña original permanece disponible para edición.

### RF-REV-06: Editar la reseña propia

- Un usuario autenticado DEBE poder editar la calificación y el comentario de su propia reseña.
- El formulario de edición DEBE iniciar con los valores persistidos.
- `user_id`, `destination_id`, `created_at` e identidad de la reseña NO DEBEN ser editables desde la UI.
- La modificación DEBE actualizar `updated_at` de forma controlada.
- Si falla, la versión persistida DEBE permanecer visible y el formulario DEBE conservar los cambios no guardados cuando sea seguro.
- Una edición correcta DEBE actualizar lista y métricas y mostrar un mensaje accesible.

#### Escenario: usuario intenta editar una reseña ajena

- **DADO** dos usuarios A y B y una reseña propiedad de B,
- **CUANDO** A intenta modificarla mediante una llamada directa,
- **ENTONCES** RLS impide el cambio,
- **Y** el contenido de B permanece intacto.

### RF-REV-07: Eliminar la reseña propia

- Un usuario autenticado DEBE poder eliminar su propia reseña.
- La interfaz DEBE solicitar confirmación explícita antes del borrado.
- El `DELETE` DEBE filtrar por la identidad de la reseña y el usuario de la sesión además de depender de RLS.
- La reseña NO DEBE desaparecer definitivamente de la UI hasta que Supabase confirme la eliminación.
- Una eliminación correcta DEBE recalcular métricas y mostrar un mensaje accesible.
- Si falla, la reseña DEBE conservarse y mostrarse un error seguro.

### RF-REV-08: Promedio y cantidad

- El sistema DEBE calcular la calificación promedio a partir de `rating` en las filas persistidas del destino.
- El promedio NO DEBE aceptar ni confiar en un valor calculado enviado por el cliente.
- El promedio DEBE mostrarse con una precisión consistente, propuesta en un decimal.
- La cantidad total DEBE corresponder al número real de filas persistidas para el destino.
- Crear, editar o eliminar una reseña DEBE actualizar ambas métricas.
- Sin reseñas, la cantidad DEBE ser `0` y el promedio DEBE mostrarse como “Sin calificaciones” o estado equivalente, no como una calificación real de cero.

#### Escenario: recalculado tras edición

- **DADO** un destino con dos calificaciones de 3 y 5,
- **CUANDO** el autor cambia la calificación 3 por 4,
- **ENTONCES** el total permanece en 2,
- **Y** el promedio cambia de 4.0 a 4.5 después de confirmar la edición.

### RF-REV-09: Autenticación requerida para mutaciones

- Un visitante NO DEBE crear, editar ni eliminar reseñas.
- Si intenta publicar, la interfaz DEBE explicar que necesita iniciar sesión y ofrecer o abrir el flujo de acceso existente.
- Mientras la sesión sea indeterminada, la aplicación NO DEBE habilitar una mutación ni asumir prematuramente que el usuario es visitante.
- Una intención previa NO DEBE publicarse automáticamente después del login sin una nueva confirmación.
- La lectura pública DEBE seguir disponible aunque no exista sesión.

### RF-REV-10: Persistencia y restauración

- Todas las reseñas de usuarios DEBEN persistirse en `public.reviews` de Supabase.
- Después de recargar o reabrir el detalle, lista y métricas DEBEN reconstruirse desde Supabase.
- No se DEBEN persistir reseñas nuevas en almacenamiento local o en el mock.
- Al cambiar de usuario o cerrar sesión, la aplicación DEBE limpiar la reseña propia y formularios privados del usuario anterior.
- Una respuesta tardía de otro destino o usuario NO DEBE repoblar el estado actual.

### RF-REV-11: Mensajes de éxito y error

- Crear, editar y eliminar DEBEN producir mensajes de éxito específicos.
- Errores de validación, duplicado, red, sesión, FK, RLS y servicio DEBEN traducirse a mensajes seguros en español.
- Los mensajes NO DEBEN revelar SQL, tokens, claves, UUID ajenos ni detalles internos de Supabase.
- Los éxitos DEBEN anunciarse mediante una región de estado accesible.
- Los errores DEBEN anunciarse como alerta y ofrecer reintento cuando sea seguro.
- Los mensajes NO DEBEN comunicarse únicamente mediante color.

### RF-REV-12: Preservación de funcionalidades actuales

- El cambio NO DEBE modificar búsqueda, filtros, ordenamiento ni selección del catálogo.
- El cambio NO DEBE romper apertura, cierre, backdrop ni restitución de foco del detalle.
- El cambio NO DEBE alterar guardar, quitar o consultar favoritos.
- El cambio NO DEBE alterar registro, login, recuperación, perfil o cierre de sesión.
- El fallback mock DEBE continuar mostrando el catálogo cuando Supabase no esté configurado; en ese caso las reseñas mock serán de solo lectura.

## 3. Esquema obligatorio

### Tabla `public.reviews`

| Campo | Tipo | Requisitos |
|---|---|---|
| `id` | `uuid` | PK, NOT NULL, valor generado por defecto. |
| `user_id` | `uuid` | NOT NULL, FK a `auth.users(id)`, `ON DELETE CASCADE`. |
| `destination_id` | tipo exacto de `public.destinations.id` | NOT NULL, FK, `ON DELETE CASCADE`. |
| `rating` | `smallint` o entero equivalente | NOT NULL, CHECK entre 1 y 5. |
| `comment` | `text` | NOT NULL, contenido recortado no vacío y dentro del máximo definido. |
| `created_at` | `timestamptz` | NOT NULL, fecha UTC actual por defecto. |
| `updated_at` | `timestamptz` | NOT NULL, fecha UTC actual y mantenimiento controlado. |

La tabla DEBE declarar una restricción única sobre `(user_id, destination_id)`. La migración DEBE ejecutarse después de la creación de `public.destinations` y utilizar exactamente el tipo real de su PK.

### Integridad referencial

- No se DEBE aceptar un `user_id` inexistente.
- No se DEBE aceptar un `destination_id` inexistente.
- Eliminar un usuario DEBE eliminar sus reseñas en cascada.
- Eliminar un destino DEBE eliminar sus reseñas en cascada.
- El cliente solo DEBE editar `rating` y `comment`.

## 4. Requisitos de seguridad y RLS

### RS-REV-01: RLS obligatoria

- `public.reviews` DEBE tener RLS habilitada.
- `anon` y `authenticated` DEBEN recibir únicamente los privilegios necesarios.
- `service_role` NO DEBE exponerse en el cliente.
- Ocultar botones NO DEBE considerarse una medida de autorización suficiente.

### RS-REV-02: Lectura pública

- Una política de `SELECT` DEBE permitir lectura a `anon` y `authenticated`.
- La lectura de reseñas NO DEBE conceder acceso a `auth.users` ni revelar correo o metadata privada.
- La consulta pública DEBE limitarse a campos necesarios para mostrar contenido, fecha, calificación y propiedad cuando corresponda.

### RS-REV-03: Inserción propia

- La política de `INSERT` DEBE utilizar `WITH CHECK ((select auth.uid()) = user_id)` o condición equivalente.
- Un usuario NO DEBE crear una reseña en nombre de otro.
- La autorización NO DEBE depender de metadata editable.

### RS-REV-04: Edición propia

- La política de `UPDATE` DEBE usar `USING ((select auth.uid()) = user_id)` para seleccionar filas editables.
- También DEBE usar `WITH CHECK ((select auth.uid()) = user_id)` para impedir cambiar la propiedad.
- Un usuario NO DEBE modificar una reseña ajena aunque conozca su UUID.

### RS-REV-05: Eliminación propia

- La política de `DELETE` DEBE usar `USING ((select auth.uid()) = user_id)` o condición equivalente.
- Un usuario NO DEBE eliminar reseñas ajenas.
- Un visitante NO DEBE disponer de privilegios de borrado.

#### Escenario: aislamiento de mutaciones

- **DADO** dos usuarios A y B con reseñas diferentes,
- **CUANDO** A intenta actualizar o eliminar la reseña de B,
- **ENTONCES** Supabase no modifica ninguna fila de B,
- **Y** ambos siguen pudiendo leer públicamente las reseñas.

## 5. Requisitos no funcionales

### RNF-REV-01: Accesibilidad

- Estrellas, formulario, edición, confirmación y eliminación DEBEN funcionar con teclado.
- Los controles DEBEN tener etiquetas y foco visible.
- Toda calificación visual DEBE incluir una alternativa textual.
- Errores de campo DEBEN asociarse mediante semántica accesible.
- Carga, vacío, métricas y mensajes dinámicos DEBEN ser comprensibles para lectores de pantalla.
- Los anuncios NO DEBEN mover el foco inesperadamente.

### RNF-REV-02: Responsividad y consistencia visual

- Lista y formulario DEBEN funcionar desde 320 px sin desbordamiento horizontal.
- Los controles DEBEN mantener un área táctil suficiente.
- Los estilos DEBEN reutilizar Vanilla CSS y los tokens existentes.
- La sección NO DEBE ocultar información ni controles actuales del detalle.

### RNF-REV-03: Rendimiento

- Las consultas DEBEN filtrar por `destination_id` y usar índices apropiados.
- La aplicación NO DEBE descargar todas las reseñas de todos los destinos para abrir uno.
- El promedio y total NO DEBEN calcularse con consultas individuales por reseña.
- Solicitudes repetidas durante una mutación pendiente NO DEBEN generar operaciones duplicadas.

### RNF-REV-04: Consistencia y concurrencia

- La restricción única DEBE resolver creaciones concurrentes.
- Lista, reseña propia y métricas DEBEN corresponder a la misma fuente persistida.
- Respuestas tardías DEBEN ignorarse si cambió destino o sesión.
- Los cambios visuales optimistas, si se usan, DEBEN ser reversibles.

### RNF-REV-05: Mantenibilidad y privacidad

- Las llamadas a `public.reviews` DEBEN permanecer fuera de componentes presentacionales.
- Errores internos DEBEN traducirse en una capa separada.
- Migraciones y políticas DEBEN ser reproducibles desde el repositorio.
- No se DEBEN registrar comentarios completos, tokens o datos personales innecesarios.
- La interfaz pública NO DEBE exponer correo ni metadata privada del autor.

## 6. Criterios globales de aceptación

El cambio se considerará terminado únicamente cuando:

1. lectura pública, creación, edición y eliminación funcionen contra Supabase real;
2. calificación y comentario se validen tanto en cliente como en base de datos;
3. exista como máximo una reseña por usuario y destino incluso bajo concurrencia;
4. promedio y cantidad coincidan con las filas persistidas y se actualicen tras cada mutación;
5. un usuario solo pueda editar o eliminar su propia reseña;
6. pruebas con `anon` y dos usuarios demuestren las políticas RLS;
7. visitantes puedan leer pero no mutar y reciban el flujo de inicio de sesión al intentar publicar;
8. éxito, error, carga y vacío sean específicos, seguros y accesibles;
9. recarga, cambio de destino, logout y cambio de usuario no produzcan estado obsoleto;
10. catálogo, detalle, favoritos y autenticación conserven su comportamiento actual;
11. pruebas automatizadas, `npm run lint` y `npm run build` finalicen correctamente.
