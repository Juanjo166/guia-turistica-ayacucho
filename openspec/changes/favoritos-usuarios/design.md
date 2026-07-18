# Diseño: Favoritos de Usuarios

**Cambio**: `favoritos-usuarios`  
**Estado**: Diseño propuesto  
**Stack**: React 19, Vite, JavaScript, Vanilla CSS y Supabase

---

## 1. Decisiones arquitectónicas

### 1.1 Supabase como fuente de verdad

Los favoritos representan datos privados asociados a una identidad. No se implementará un fallback mock ni persistencia en `localStorage`: una lista local tendría reglas de seguridad y sincronización distintas de producción.

La interfaz podrá conservar un conjunto de IDs en memoria para renderizar rápidamente el estado de cada tarjeta, pero Supabase seguirá siendo la fuente de verdad. Al iniciar o restaurar una sesión se consultarán nuevamente los favoritos del usuario.

### 1.2 Modelo relacional sin duplicados

`public.favorites` será una tabla puente entre usuarios y destinos. La pareja `(user_id, destination_id)` será su clave primaria, de modo que el mismo usuario no pueda guardar dos veces el mismo destino aunque existan clics concurrentes o varias pestañas abiertas.

```text
auth.users 1 ──────── N public.favorites N ──────── 1 public.destinations
       id                  user_id
                           destination_id                  id
```

No se añadirá un UUID sustituto porque la identidad natural del registro es precisamente la pareja usuario-destino.

### 1.3 Autorización en base de datos

El cliente autenticado utilizará la clave pública de Supabase y nunca `service_role`. RLS será obligatoria y cada política comparará `user_id` con `(select auth.uid())`.

Se crearán políticas separadas:

- `SELECT`: el usuario puede leer filas propias;
- `INSERT`: `WITH CHECK` exige que el nuevo `user_id` sea el de la sesión;
- `DELETE`: el usuario puede eliminar filas propias;
- no se concederá `UPDATE`, ya que las relaciones son inmutables;
- `anon` no tendrá políticas sobre la tabla.

El frontend no podrá autorizar una operación únicamente ocultando botones o filtrando filas.

### 1.4 Estado compartido por sesión

Se utilizará un propietario único del estado, por ejemplo `FavoritesProvider`, situado dentro de `AuthProvider` o consumiendo su contexto:

```text
FavoritesProvider
├── favoriteIds: Set<destinationId>
├── loading
├── pendingIds: Set<destinationId>
├── error
├── isFavorite(destinationId)
├── addFavorite(destinationId)
├── removeFavorite(destinationId)
└── refreshFavorites()
```

Reglas de ciclo de vida:

1. Mientras la sesión sea indeterminada, no consultar favoritos.
2. Cuando exista `user`, cargar únicamente sus IDs.
3. Si cambia el UUID del usuario, limpiar primero el estado anterior.
4. Al cerrar sesión, vaciar favoritos, operaciones pendientes y mensajes privados.
5. Ignorar resultados tardíos pertenecientes a una sesión anterior.

Un `Set` facilita consultar el estado de una tarjeta sin recorrer la colección, pero deberá reemplazarse de forma inmutable al actualizar React.

### 1.5 Servicio de favoritos

`src/api/favoriteService.js` encapsulará la infraestructura y será la única capa que llame a la tabla:

- `fetchFavoriteIds(userId)`;
- `fetchFavoriteDestinations(userId)` con relación a `destinations`;
- `createFavorite({ userId, destinationId })`;
- `deleteFavorite({ userId, destinationId })`.

Todas las consultas incluirán el usuario explícitamente además de depender de RLS. Esto reduce datos transferidos, pero no sustituye la política.

Un conflicto de unicidad para una pareja que ya existe se tratará como resultado idempotente: la interfaz conservará el estado guardado y no creará otra fila. Otros errores se propagarán mediante códigos internos estables para traducirlos en la UI.

### 1.6 Integración con las tarjetas

`DestinationCard` recibirá propiedades presentacionales, por ejemplo:

```javascript
isFavorite
isFavoritePending
onToggleFavorite
```

El control será un `<button type="button">` separado de “Ver detalles”. Debe impedir que su clic abra accidentalmente el modal y tendrá:

- nombre accesible dinámico: “Guardar [destino] en favoritos” o “Quitar [destino] de favoritos”;
- `aria-pressed` para representar el estado;
- icono acompañado por estado accesible, sin depender solo del color;
- indicador de carga y bloqueo mientras la operación del destino esté pendiente;
- área táctil suficiente en móvil.

La tarjeta no conocerá Supabase ni la sesión. Delegará la acción a la capa contenedora.

### 1.7 Visitantes y autenticación requerida

Cuando un visitante pulse el control:

1. no se ejecutará ninguna mutación;
2. se mostrará un mensaje que explique que debe iniciar sesión;
3. se abrirá el `AuthDialog` existente en modo de inicio de sesión;
4. la acción no se completará automáticamente tras autenticar para evitar una mutación inesperada; el usuario podrá repetirla.

Mientras `AuthProvider` restaure la sesión, el control no asumirá que el usuario es visitante y permanecerá temporalmente deshabilitado.

### 1.8 Vista Mis favoritos

Se añadirá la ruta privada `/favoritos`, protegida mediante `RequireAuth`. La vista reutilizará `DestinationGrid` y `DestinationCard` para conservar diseño y accesibilidad.

Estados previstos:

- restaurando sesión;
- cargando destinos favoritos;
- lista con tarjetas;
- lista vacía con enlace al catálogo;
- error con acción de reintento;
- visitante con invitación a iniciar sesión.

La vista no heredará el filtro activo del catálogo ni alterará la colección general. Al quitar una tarjeta, esta desaparecerá de Mis favoritos después de confirmar la eliminación.

### 1.9 Navegación

Los usuarios autenticados dispondrán de un enlace **Mis favoritos** en el menú de usuario o navegación privada. Los visitantes no verán ese enlace como acceso directo, aunque navegar manualmente a `/favoritos` producirá el estado protegido de `RequireAuth`.

No se incorporará una librería de routing si la aplicación mantiene su estrategia actual por `window.location.pathname`; la implementación seguirá el patrón ya existente para `/cuenta` salvo que exista un cambio arquitectónico independiente.

## 2. Flujo de datos

### Carga inicial

```text
AuthProvider restaura sesión
        ↓
FavoritesProvider recibe user.id
        ↓
favoriteService.fetchFavoriteIds(user.id)
        ↓
Supabase aplica RLS y devuelve filas propias
        ↓
Set de destination_id
        ↓
DestinationCard representa aria-pressed y estado visual
```

### Guardar favorito

```text
Clic en tarjeta
  ├─ sin sesión → mensaje + AuthDialog; no INSERT
  └─ con sesión → marcar destino pendiente
                 → INSERT (user_id, destination_id)
                 → RLS + PK compuesta
                 ├─ éxito/duplicado → añadir ID al estado + mensaje de éxito
                 └─ error → conservar estado previo + mensaje de error
```

### Quitar favorito

```text
Clic en destino guardado
        ↓
marcar destino pendiente
        ↓
DELETE filtrado por user_id y destination_id
        ↓
RLS verifica propiedad
  ├─ éxito → retirar ID + mensaje de éxito
  └─ error → conservar ID + mensaje de error
```

## 3. Modelo de datos

### Tabla `public.favorites`

| Columna | Tipo | Restricciones | Uso |
|---|---|---|---|
| `user_id` | `uuid` | NOT NULL, FK a `auth.users(id)`, `ON DELETE CASCADE` | Propietario del favorito. |
| `destination_id` | mismo tipo que `public.destinations.id` | NOT NULL, FK a `public.destinations(id)`, `ON DELETE CASCADE` | Destino guardado. |
| `created_at` | `timestamptz` | NOT NULL, default UTC actual | Fecha de incorporación. |

Restricciones e índices:

- `PRIMARY KEY (user_id, destination_id)`;
- índice adicional por `destination_id` solo si se requiere para mantenimiento o borrados de la FK;
- no se admiten valores nulos;
- la migración debe usar exactamente el tipo real de `public.destinations.id`; no debe convertir IDs en el cliente.

### Borrado en cascada

- Si se elimina un usuario desde Auth, se eliminan sus favoritos.
- Si se elimina un destino, se eliminan todas sus relaciones de favoritos.
- El cliente no elimina usuarios ni destinos como parte de esta funcionalidad.

## 4. Políticas RLS previstas

| Operación | Rol | Condición |
|---|---|---|
| `SELECT` | `authenticated` | `USING ((select auth.uid()) = user_id)` |
| `INSERT` | `authenticated` | `WITH CHECK ((select auth.uid()) = user_id)` |
| `DELETE` | `authenticated` | `USING ((select auth.uid()) = user_id)` |
| `UPDATE` | ninguno | No permitido. |
| Cualquier operación | `anon` | No permitida. |

La migración habilitará RLS explícitamente, otorgará únicamente los privilegios necesarios a `authenticated` y revocará accesos innecesarios de `anon`.

## 5. Mensajes y manejo de errores

Los mensajes se mostrarán en español y no expondrán detalles internos, SQL, UUID ajenos ni contenido de la sesión.

| Situación | Mensaje esperado |
|---|---|
| Guardado correcto | “Añadimos [destino] a tus favoritos.” |
| Eliminación correcta | “Quitamos [destino] de tus favoritos.” |
| Visitante | “Inicia sesión para guardar destinos en tus favoritos.” |
| Red o servicio no disponible | “No pudimos actualizar tus favoritos. Inténtalo nuevamente.” |
| Sesión vencida | “Tu sesión terminó. Inicia sesión nuevamente.” |
| Destino inexistente | “Este destino ya no está disponible.” |
| Error desconocido | “Ocurrió un problema al actualizar tus favoritos.” |

Los éxitos utilizarán una región `role="status"` o `aria-live="polite"`; los errores utilizarán `role="alert"`. Los mensajes no dependerán únicamente del color y no desplazarán el foco de forma inesperada.

## 6. Consistencia y concurrencia

- Solo habrá una operación pendiente por destino y usuario.
- Clics repetidos mientras la operación esté activa no enviarán solicitudes adicionales.
- La PK compuesta será la defensa definitiva contra duplicados.
- Si la UI usa actualización optimista, deberá conservar el estado anterior y revertirlo ante error.
- Después de un conflicto o respuesta ambigua se podrá refrescar la colección desde Supabase.
- Las respuestas se asociarán al usuario que inició la solicitud para impedir contaminación entre sesiones.

## 7. Accesibilidad y responsividad

- El botón de favorito será accesible por teclado y mostrará foco visible.
- `aria-pressed` coincidirá siempre con el estado visual.
- El icono no será la única forma de comunicar el estado.
- Carga, éxito, error y lista vacía tendrán texto comprensible para lectores de pantalla.
- El control no cubrirá el título, las insignias ni la acción “Ver detalles”.
- Catálogo y Mis favoritos conservarán una, dos y tres columnas en los breakpoints actuales desde 320 px.
- El acceso a Mis favoritos y los mensajes serán operables en móvil y escritorio.

## 8. Límites de integración

- No se cambiarán consultas, estados ni contratos de búsqueda, filtros u ordenamiento.
- No se cambiarán los mecanismos de apertura, cierre y foco del modal de detalle.
- No se modificarán flujos de registro, login, recuperación o perfil salvo para invocar el diálogo existente.
- No se añadirá persistencia local para visitantes.
- El catálogo mock seguirá disponible para presentar destinos, pero guardar favoritos exigirá un destino existente en `public.destinations` y un Supabase configurado.

## 9. Estrategia de verificación

1. Aplicar la migración en un proyecto Supabase de prueba.
2. Verificar esquema, claves foráneas, cascadas y PK compuesta.
3. Probar `SELECT`, `INSERT` y `DELETE` con dos usuarios; todo acceso cruzado debe fallar.
4. Confirmar que un visitante no envía mutaciones y recibe el flujo de login.
5. Confirmar persistencia después de recargar y restaurar sesión.
6. Revisar tarjetas y Mis favoritos en estados vacío, carga, éxito y error.
7. Simular doble clic y solicitudes concurrentes para comprobar la ausencia de duplicados.
8. Auditar teclado, anuncios accesibles y responsive desde 320 px.
9. Ejecutar las pruebas automatizadas previstas, `npm run lint` y `npm run build`.
