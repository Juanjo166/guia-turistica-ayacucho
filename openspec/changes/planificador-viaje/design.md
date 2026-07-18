# Diseño: Planificador de Viaje

**Cambio**: `planificador-viaje`  
**Estado**: Diseño propuesto  
**Stack**: React 19, Vite, JavaScript, Vanilla CSS y Supabase

---

## 1. Decisiones arquitectónicas

### 1.1 Supabase como fuente de verdad

Los itinerarios son datos privados ligados a una identidad. Supabase será la fuente de verdad y no se implementará persistencia alternativa en `localStorage`. El frontend podrá mantener un borrador en memoria mientras se edita, pero solo considerará guardados los cambios confirmados por el backend.

La restauración de sesión deberá completarse antes de consultar o decidir el acceso a Mis viajes. Al cerrar sesión o cambiar de usuario se limpiarán inmediatamente planes, borradores, estados pendientes y mensajes privados.

### 1.2 Modelo cabecera-detalle

`public.trip_plans` almacenará propiedad, nombre, duración y marcas temporales. `public.trip_plan_items` representará cada destino incluido, el día asignado y su posición manual.

```text
auth.users 1 ───── N trip_plans 1 ───── N trip_plan_items N ───── 1 destinations
       id           user_id              trip_plan_id               id
                    days                 destination_id
                                         day_number
                                         position
```

La identidad de un elemento podrá ser un UUID independiente para simplificar mutaciones, pero la unicidad funcional se garantizará con `(trip_plan_id, destination_id)`.

### 1.3 Duración y días válidos

`trip_plans.days` solo aceptará `1`, `2` o `3`. Cada elemento tendrá `day_number >= 1` y deberá cumplir `day_number <= trip_plans.days`.

Como un `CHECK` de PostgreSQL no debe depender de otra fila, esta regla cruzada se garantizará mediante una función/trigger o una función RPC transaccional versionada en una migración. La misma operación impedirá reducir la duración si existen elementos en días que quedarían fuera de rango, salvo que la solicitud incluya su reasignación o eliminación atómica.

### 1.4 Orden manual determinista

La posición será un entero no negativo o positivo definido de forma consistente por la migración y el servicio. El diseño utilizará posiciones contiguas dentro de cada día y una restricción única `(trip_plan_id, day_number, position)`.

Agregar un destino lo colocará al final del día elegido. Moverlo dentro del día o hacia otro día recalculará las posiciones afectadas. Para evitar colisiones temporales con la restricción única, el reordenamiento se ejecutará de forma atómica mediante una función SQL/RPC o una estrategia transaccional equivalente, no mediante actualizaciones independientes expuestas a estados parciales.

### 1.5 Autorización en base de datos

El cliente utilizará únicamente la clave pública de Supabase. `service_role` nunca se expondrá en el frontend.

En `trip_plans`, las políticas de `SELECT`, `INSERT`, `UPDATE` y `DELETE` comprobarán que `(select auth.uid()) = user_id`. En `trip_plan_items`, las políticas autorizarán una fila únicamente si su `trip_plan_id` pertenece al usuario autenticado. La creación o cambio de un elemento también validará el plan destino mediante `WITH CHECK`.

Los RPC con privilegios elevados, si son necesarios para operaciones atómicas, fijarán un `search_path` seguro, validarán explícitamente `auth.uid()` y no aceptarán actuar en nombre de otro usuario.

### 1.6 Separación entre persistencia y presentación

Las llamadas a Supabase se concentrarán en un servicio de itinerarios. Los componentes recibirán datos normalizados y callbacks; no construirán consultas ni interpretarán mensajes crudos del backend.

El estado compartido o controlador de la vista será responsable de:

- cargar los planes del usuario activo;
- cargar un plan con sus destinos ordenados;
- conservar el borrador actual y detectar cambios;
- serializar creación, guardado, reordenamiento y eliminación;
- ignorar respuestas de una sesión o selección anterior;
- traducir errores a códigos y mensajes seguros.

## 2. Esquema de datos propuesto

### 2.1 `public.trip_plans`

| Campo | Tipo | Restricciones |
|---|---|---|
| `id` | `uuid` | PK, `default gen_random_uuid()`. |
| `user_id` | `uuid` | NOT NULL, FK a `auth.users(id)`, `ON DELETE CASCADE`. |
| `name` | `text` | NOT NULL, contenido recortado y longitud acotada. |
| `days` | `smallint` | NOT NULL, `CHECK (days IN (1, 2, 3))`. |
| `created_at` | `timestamptz` | NOT NULL, fecha UTC actual por defecto. |
| `updated_at` | `timestamptz` | NOT NULL, fecha UTC actual y actualización controlada. |

Se añadirá un índice orientado a listar los planes de un usuario por actualización reciente.

### 2.2 `public.trip_plan_items`

| Campo | Tipo | Restricciones |
|---|---|---|
| `id` | `uuid` | PK, `default gen_random_uuid()`. |
| `trip_plan_id` | `uuid` | NOT NULL, FK a `trip_plans(id)`, `ON DELETE CASCADE`. |
| `destination_id` | tipo exacto de `destinations.id` | NOT NULL, FK a `destinations(id)`, política de borrado definida por migración. |
| `day_number` | `smallint` | NOT NULL, día entre 1 y 3 y no mayor que la duración del plan. |
| `position` | `integer` | NOT NULL, posición válida dentro del día. |
| `created_at` | `timestamptz` | NOT NULL, fecha UTC actual por defecto. |

Restricciones e índices:

- `UNIQUE (trip_plan_id, destination_id)` para evitar destinos duplicados;
- `UNIQUE (trip_plan_id, day_number, position)` para un orden inequívoco;
- índice para cargar elementos por plan, día y posición;
- validación previa del tipo real de `public.destinations.id` antes de crear la FK.

La política de borrado de un destino se resolverá explícitamente en la migración. Se prefiere `ON DELETE CASCADE` para no dejar elementos huérfanos, acompañado de una prueba que confirme que no elimina la cabecera del viaje.

## 3. Operaciones de dominio

### 3.1 Crear plan

El servicio validará sesión, nombre y duración, e insertará una cabecera inicialmente vacía. La respuesta confirmada será el único identificador utilizado por el editor.

### 3.2 Agregar y quitar destino

Agregar exigirá plan propio, destino existente, día válido y ausencia de duplicado. La posición se calculará al final del día dentro de una operación segura frente a concurrencia. Quitar eliminará solo el elemento indicado y compactará las posiciones restantes del día.

Si el usuario activa la acción desde el catálogo sin sesión, no se enviará ninguna mutación y se abrirá u ofrecerá el flujo de autenticación existente. Con sesión, la interfaz permitirá elegir un plan propio existente o iniciar uno nuevo.

### 3.3 Asignar y ordenar

El editor representará los días como listas ordenadas. Una interacción de mover enviará el orden final afectado, no una secuencia de mutaciones visuales independientes. El backend validará propiedad, pertenencia de todos los elementos, día objetivo y unicidad antes de confirmar el nuevo orden.

El ordenamiento deberá ser operable por teclado además de cualquier interacción de arrastrar y soltar. Se ofrecerán controles equivalentes como “Mover arriba”, “Mover abajo” y “Mover al día…”.

### 3.4 Editar metadatos y duración

El nombre podrá actualizarse después de validarse. Aumentar la duración añadirá secciones vacías. Reducirla solo se permitirá si ningún elemento queda fuera del nuevo rango o si la operación incluye una decisión explícita y atómica para esos elementos.

### 3.5 Eliminar plan

La eliminación requerirá confirmación explícita, filtrará por el propietario y eliminará sus elementos mediante cascada. La UI retirará el plan de Mis viajes únicamente después de una respuesta confirmada.

## 4. Navegación y componentes previstos

- Ruta privada `/mis-viajes` para listado de planes propios.
- Ruta o estado privado de editor para crear y modificar un plan.
- Acción **Agregar al viaje** integrada en tarjetas o detalle sin sustituir favoritos ni **Ver detalles**.
- Selector de plan y día para agregar un destino.
- Editor con nombre, duración y una lista ordenada por día.
- Resumen de cada plan en Mis viajes con acciones de abrir/editar y eliminar.
- Protección mediante el mecanismo de autenticación existente, esperando restauración de sesión.

Los nombres y límites exactos de componentes se decidirán durante la implementación respetando la arquitectura real del repositorio.

## 5. Estados y errores

Se distinguirán, como mínimo:

- restaurando sesión;
- cargando planes;
- lista vacía;
- cargando un plan;
- borrador sin guardar y guardando;
- reordenando o eliminando;
- error recuperable con reintento;
- sesión vencida;
- conflicto de duplicado;
- validación de nombre, duración o día;
- contenido cargado y guardado correctamente.

Los mensajes no expondrán SQL, tokens, UUID ajenos ni detalles internos de Supabase. Una sesión vencida limpiará datos privados y conducirá al flujo de acceso existente.

## 6. Accesibilidad y responsive

- Formularios y controles tendrán etiquetas, foco visible y mensajes asociados.
- El orden actual se expresará en texto y no dependerá solo de la posición visual.
- Reordenar y cambiar de día será posible mediante teclado.
- Los cambios dinámicos se anunciarán mediante regiones de estado o alerta apropiadas.
- La confirmación de borrado gestionará y restituirá el foco.
- Las listas por día serán utilizables desde 320 px y conservarán controles táctiles suficientes.
- Los estilos reutilizarán Vanilla CSS y los tokens existentes.

## 7. Consistencia y concurrencia

- Las mutaciones para un mismo plan se serializarán o bloquearán mientras estén pendientes.
- El backend comprobará propiedad e integridad en cada operación, incluso si la UI ya validó.
- Los conflictos de versión u orden no sobrescribirán silenciosamente cambios más recientes; se recargará el plan o se informará al usuario.
- Tras una mutación, el estado local se reconciliará con la respuesta confirmada.
- Las respuestas tardías de otro usuario, plan o solicitud quedarán descartadas.

## 8. Límites de integración

- No se modificarán los contratos de búsqueda, filtros, ordenamiento del catálogo o selección de destino.
- Agregar al viaje no abrirá por accidente el detalle ni activará favoritos.
- No se alterarán registro, login, recuperación, perfil o cierre de sesión.
- No se modificarán datos o políticas de favoritos y reseñas.
- El catálogo podrá conservar su fallback de presentación, pero persistir un elemento exigirá Supabase configurado, sesión válida y un destino existente en `public.destinations`.

## 9. Estrategia de verificación

1. Aplicar la migración en un proyecto Supabase de prueba.
2. Verificar tablas, tipos, checks, FKs, cascadas, índices y restricciones únicas.
3. Probar con dos usuarios todas las operaciones permitidas y los intentos cruzados bloqueados.
4. Probar duplicados, posiciones concurrentes y días fuera de duración directamente en la base de datos.
5. Confirmar creación, recarga, edición, reducción/aumento de duración y eliminación.
6. Confirmar agregar, quitar, cambiar de día y ordenar desde teclado y puntero.
7. Verificar restauración, logout, cambio de usuario y respuestas tardías.
8. Auditar estados vacíos, errores, foco, anuncios y responsive desde 320 px.
9. Ejecutar pruebas automatizadas, `npm run lint` y `npm run build`.
