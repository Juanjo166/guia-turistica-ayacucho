# Propuesta de Cambio: Favoritos de Usuarios

**Identificador**: `favoritos-usuarios`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-15  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Incorporar favoritos personales para que una persona autenticada pueda guardar destinos, reconocer su estado directamente en el catálogo, retirarlos cuando deje de interesarle y consultarlos en una vista privada denominada **Mis favoritos**.

Los favoritos se persistirán en Supabase mediante una tabla relacional protegida con Row Level Security (RLS). La autorización se aplicará en la base de datos para asegurar que cada usuario solo pueda consultar y gestionar sus propios registros.

## 2. Motivación

El catálogo permite descubrir y consultar destinos, pero actualmente no ofrece una forma de conservar una selección personal. Esto obliga al visitante a recordar o volver a buscar los atractivos que le interesaron y desaprovecha la autenticación ya disponible.

La nueva capacidad permitirá:

- construir una lista personal persistente;
- reconocer de inmediato qué destinos ya fueron guardados;
- recuperar la selección después de recargar o iniciar sesión en otro dispositivo;
- proteger la información personal mediante la identidad y las políticas de Supabase.

## 3. Objetivo

Permitir que cada usuario autenticado gestione una colección privada y sin duplicados de destinos favoritos, con estados visuales claros y mensajes accesibles de éxito o error, sin modificar el comportamiento existente de búsqueda, filtros, ordenamiento o detalle del catálogo.

## 4. Alcance

### Incluido

1. Acción para guardar un destino como favorito desde cada `DestinationCard`.
2. Acción para quitar un destino de favoritos desde cada tarjeta, incluida la vista privada.
3. Indicador visual y accesible del estado guardado/no guardado.
4. Vista protegida **Mis favoritos** en `/favoritos`.
5. Solicitud de inicio de sesión cuando un visitante intenta guardar un favorito.
6. Persistencia de favoritos en Supabase.
7. Tabla `public.favorites` relacionada con `auth.users` y `public.destinations`.
8. Clave compuesta o restricción única que impida duplicar la pareja usuario-destino.
9. RLS para que cada usuario solo lea, inserte y elimine sus propios favoritos.
10. Estados de carga y mensajes de éxito y error para las operaciones.
11. Limpieza del estado de favoritos al cerrar sesión o cambiar de usuario.
12. Verificación de seguridad con al menos dos usuarios autenticados.

### Fuera de alcance

- Favoritos públicos, compartidos o colaborativos.
- Listas múltiples, carpetas, etiquetas o notas personales.
- Recomendaciones automáticas basadas en favoritos.
- Ordenamiento manual de la lista personal.
- Notificaciones por correo o push.
- Favoritos anónimos persistidos en almacenamiento local.
- Cambios en los datos turísticos de los destinos.
- Rediseño de búsqueda, filtros, ordenamiento, modal o autenticación.
- Panel administrativo para consultar favoritos de otros usuarios.

## 5. Historias de usuario

- **US-FAV-01 — Guardar**: Como usuario autenticado, quiero guardar un destino para consultarlo posteriormente.
- **US-FAV-02 — Quitar**: Como usuario autenticado, quiero retirar un destino de mi lista cuando deje de interesarme.
- **US-FAV-03 — Reconocer estado**: Como usuario, quiero ver en cada tarjeta si un destino ya está guardado para evitar acciones repetidas.
- **US-FAV-04 — Consultar lista**: Como usuario autenticado, quiero abrir Mis favoritos y ver todos mis destinos guardados.
- **US-FAV-05 — Solicitud de acceso**: Como visitante, quiero recibir una explicación y una acción de inicio de sesión al intentar guardar un destino.
- **US-FAV-06 — Confirmación**: Como usuario, quiero recibir confirmación o un error comprensible después de cada operación.

## 6. Impacto esperado

### Base de datos

- Nueva tabla `public.favorites`.
- Relaciones hacia `auth.users(id)` y `public.destinations(id)` con eliminación en cascada.
- Clave primaria compuesta para impedir favoritos duplicados.
- Políticas RLS de `SELECT`, `INSERT` y `DELETE` para el rol `authenticated`.
- Ausencia de acceso para `anon`.

### Frontend

- Servicio de datos para consultar, guardar y eliminar favoritos.
- Estado compartido de favoritos vinculado a la sesión actual.
- Control de favorito accesible en `DestinationCard`.
- Vista privada `/favoritos` reutilizando la presentación de destinos.
- Enlace de navegación disponible para usuarios autenticados.
- Mensajes globales o contextuales de éxito y error.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Acceso a favoritos de otro usuario | RLS basada en `(select auth.uid()) = user_id` y verificación con dos identidades. |
| Registros duplicados por clics o solicitudes concurrentes | PK compuesta, control de operación pendiente e inserción idempotente ante conflicto. |
| Estado visual desactualizado | Supabase como fuente de verdad y sincronización después de cada operación. |
| Datos del usuario anterior visibles tras logout | Limpiar IDs, solicitudes y mensajes privados al cambiar la sesión. |
| Destino eliminado con favoritos asociados | FK con `ON DELETE CASCADE`. |
| Acción de visitante enviada por error | No llamar a la base de datos sin sesión; abrir el flujo de autenticación. |
| Fallo de red deja una tarjeta en estado incorrecto | Confirmar la mutación antes de consolidar el estado o revertir el cambio optimista. |

## 8. Criterios de éxito

1. Un usuario autenticado puede guardar y quitar destinos.
2. Cada tarjeta representa correctamente el estado de favorito.
3. Mis favoritos muestra únicamente los destinos guardados por la sesión actual.
4. Un visitante no genera registros y recibe una invitación a iniciar sesión.
5. Los favoritos persisten después de recargar y restaurar la sesión.
6. La base de datos rechaza duplicados de usuario y destino.
7. RLS impide leer, insertar o eliminar favoritos ajenos.
8. Las operaciones muestran estados de carga y mensajes accesibles de éxito o error.
9. Búsqueda, filtros, ordenamiento, detalle y autenticación conservan su comportamiento actual.
10. Lint, pruebas previstas y build finalizan correctamente durante la implementación futura.
