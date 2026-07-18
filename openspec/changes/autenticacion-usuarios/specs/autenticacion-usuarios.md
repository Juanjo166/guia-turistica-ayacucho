# Especificación: Autenticación de Usuarios

**Cambio**: `autenticacion-usuarios`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)  

---

## 1. Propósito

Definir el comportamiento observable y las restricciones de seguridad del sistema de autenticación de la Guía Turística Ayacucho. Los términos **DEBE**, **NO DEBE** y **DEBERÁ** expresan requisitos obligatorios.

## 2. Requisitos funcionales

### RF-AUTH-01: Registro con correo y contraseña

- El sistema DEBE permitir registrar un usuario proporcionando nombre completo, correo, contraseña y confirmación.
- El sistema DEBE utilizar Supabase Auth para crear la identidad.
- El nombre completo DEBE enviarse como metadata `full_name` para inicializar el perfil.
- Si la confirmación de correo está habilitada, el sistema DEBE informar al usuario que revise su correo y NO DEBE asumir que existe una sesión inmediata.
- Si Supabase devuelve una sesión válida al registrar, el estado global DEBE reflejarla sin exigir un segundo inicio de sesión.

#### Escenario: registro pendiente de confirmación

- **DADO** un visitante con datos válidos y confirmación de correo habilitada,
- **CUANDO** completa el registro,
- **ENTONCES** Supabase crea la identidad y la interfaz muestra instrucciones para confirmar el correo,
- **Y** se crea un perfil relacionado con el UUID del usuario.

### RF-AUTH-02: Inicio de sesión

- El sistema DEBE permitir iniciar sesión con correo y contraseña mediante Supabase Auth.
- Al recibir una sesión válida, DEBE actualizar inmediatamente la identidad visible y habilitar contenido privado.
- Ante credenciales inválidas, DEBE mostrar un mensaje comprensible que no revele más información de la necesaria.

#### Escenario: inicio correcto

- **DADO** un usuario registrado y habilitado,
- **CUANDO** envía credenciales válidas,
- **ENTONCES** se establece la sesión, se carga su perfil y se muestra su identidad en la cabecera.

### RF-AUTH-03: Cierre de sesión

- El usuario autenticado DEBE disponer de una acción visible para cerrar sesión.
- El cierre DEBE eliminar la sesión local activa mediante Supabase Auth.
- Al cerrarse la sesión, la aplicación DEBE limpiar `session`, `user`, `profile` y cualquier error privado relacionado.
- El contenido protegido DEBE dejar de mostrarse inmediatamente.

### RF-AUTH-04: Persistencia y sincronización de sesión

- La aplicación DEBE restaurar la sesión gestionada por Supabase al iniciar o recargar.
- Mientras la sesión inicial sea indeterminada, DEBE existir un estado de carga y NO DEBE mostrarse contenido privado.
- La aplicación DEBE escuchar cambios de autenticación y reaccionar a inicio, cierre, renovación de token, recuperación y actualización del usuario.
- La suscripción DEBE liberarse al desmontar su proveedor.
- La aplicación NO DEBE persistir copias propias de tokens o contraseñas.

#### Escenario: recarga autenticada

- **DADO** un usuario con sesión vigente,
- **CUANDO** recarga la página,
- **ENTONCES** la aplicación restaura la sesión y vuelve a mostrar su perfil sin pedir credenciales.

### RF-AUTH-05: Recuperación de contraseña

- El sistema DEBE permitir solicitar un enlace de recuperación mediante correo.
- La respuesta visual DEBE ser la misma independientemente de que el correo esté registrado.
- El enlace DEBE regresar a una URL permitida del mismo proyecto.
- Al detectar el evento de recuperación, la aplicación DEBE solicitar y confirmar una contraseña nueva.
- La contraseña DEBE actualizarse mediante Supabase Auth y mostrar confirmación del resultado.

#### Escenario: recuperación completa

- **DADO** un usuario que olvidó su contraseña,
- **CUANDO** solicita recuperación y abre el enlace válido recibido,
- **ENTONCES** la aplicación muestra el formulario de nueva contraseña,
- **Y CUANDO** envía una contraseña válida,
- **ENTONCES** Supabase actualiza la credencial y la interfaz confirma el cambio.

### RF-AUTH-06: Protección de vistas o funciones privadas

- El sistema DEBE proporcionar un guard reutilizable que distinga carga, visitante y usuario autenticado.
- Un visitante NO DEBE ver el contenido protegido y DEBE recibir una acción para iniciar sesión.
- Un usuario autenticado DEBE poder acceder al contenido protegido.
- La protección visual NO DEBE considerarse autorización suficiente: los datos privados DEBEN protegerse además con RLS.

### RF-AUTH-07: Visualización del usuario autenticado

- La cabecera DEBE diferenciar claramente el estado visitante del autenticado.
- Para un usuario autenticado, DEBE mostrar en este orden el nombre completo, el correo como fallback y un texto genérico solo si ambos faltan.
- Si existe `avatar_url`, DEBE mostrarse con texto alternativo apropiado; si no existe, DEBE mostrarse un fallback visual accesible.
- El menú de usuario DEBE incluir la acción de cerrar sesión.

### RF-AUTH-08: Validación de formularios

- La validación DEBE ejecutarse antes de llamar a Supabase.
- El correo DEBE ser obligatorio y tener formato válido.
- El nombre completo de registro DEBE contener entre 2 y 80 caracteres.
- Las contraseñas nuevas DEBEN tener al menos 8 caracteres e incluir letras y números.
- La confirmación DEBE coincidir exactamente con la contraseña.
- Los errores DEBEN asociarse programáticamente a sus campos y conservar los valores no sensibles introducidos.
- Las contraseñas NO DEBEN registrarse, reutilizarse como texto de error ni persistirse.

### RF-AUTH-09: Manejo de errores

- El sistema DEBE representar estados de carga, éxito y error para cada operación asíncrona.
- Los envíos duplicados DEBEN impedirse mientras una solicitud esté activa.
- Los errores conocidos DEBEN traducirse a mensajes seguros en español.
- Los errores desconocidos NO DEBEN bloquear la aplicación y DEBEN ofrecer una acción de reintento.
- La recuperación y el registro NO DEBEN revelar de forma inequívoca si un correo ya existe.
- La ausencia de configuración de Supabase DEBE producir un estado controlado; NO DEBE crear una sesión simulada.

### RF-AUTH-10: Perfil relacionado con Auth

- El sistema DEBE disponer de `public.profiles` con relación uno a uno respecto de `auth.users`.
- Cada usuario nuevo DEBE generar exactamente un perfil con el mismo UUID.
- El perfil DEBE eliminarse en cascada si se elimina la identidad Auth.
- Un usuario autenticado solo DEBE poder leer y actualizar su propio perfil mediante la API pública.
- Los visitantes anónimos NO DEBEN poder consultar perfiles.

## 3. Esquema obligatorio de `profiles`

| Campo | Tipo | Requisitos |
|---|---|---|
| `id` | `uuid` | Clave primaria, no nula, referencia a `auth.users(id)`, eliminación en cascada. |
| `full_name` | `text` | Nombre visible opcional después del alta; si existe, entre 2 y 80 caracteres. |
| `avatar_url` | `text` | URL opcional del avatar. |
| `created_at` | `timestamptz` | No nulo, fecha UTC de creación por defecto. |

La tabla DEBE tener RLS habilitada. Como mínimo existirán políticas de `SELECT` y `UPDATE` para el rol `authenticated` restringidas por `(select auth.uid()) = id`. No existirá una política de lectura para `anon`.

## 4. Requisitos no funcionales

### RNF-AUTH-01: Seguridad

- Ninguna clave secreta o `service_role` DEBE incluirse en el frontend.
- La autorización NO DEBE depender de `user_metadata`, parámetros de URL o estado visual.
- Los tokens DEBEN ser administrados exclusivamente por el cliente oficial de Supabase.
- Las URL de retorno DEBEN pertenecer a la lista de redirecciones permitidas.

### RNF-AUTH-02: Accesibilidad

- Los formularios DEBEN ser operables únicamente con teclado.
- Todo campo DEBE tener etiqueta visible y atributos de autocompletado apropiados.
- Errores y confirmaciones DEBEN anunciarse mediante regiones accesibles.
- El diálogo DEBE gestionar foco inicial, confinamiento y restitución.

### RNF-AUTH-03: Responsividad y consistencia visual

- Los formularios, diálogos y menús DEBEN funcionar desde 320 px de ancho.
- Los estilos DEBEN utilizar Vanilla CSS y los tokens visuales existentes.
- Los controles DEBEN mantener áreas táctiles y contraste suficientes en temas claro y oscuro.

### RNF-AUTH-04: Mantenibilidad

- Las llamadas a Supabase Auth DEBEN permanecer fuera de los componentes visuales.
- El estado de sesión DEBE tener un único propietario global.
- Los validadores y la traducción de errores DEBEN ser funciones reutilizables y verificables de forma aislada.

## 5. Criterios globales de aceptación

El cambio se considerará completo únicamente cuando:

1. Todos los escenarios funcionales hayan sido verificados con un proyecto Supabase configurado.
2. La migración y el trigger hayan sido probados sin impedir nuevos registros.
3. Una prueba con dos usuarios confirme que RLS impide leer o modificar el perfil ajeno.
4. La restauración de sesión funcione después de una recarga completa.
5. El flujo de recuperación concluya con un inicio de sesión usando la nueva contraseña.
6. Los formularios sean utilizables por teclado en móvil y escritorio.
7. `npm run lint` y `npm run build` finalicen correctamente.

