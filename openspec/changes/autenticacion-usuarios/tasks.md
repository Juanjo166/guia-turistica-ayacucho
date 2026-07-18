# Plan de Tareas: Autenticación de Usuarios

**Cambio**: `autenticacion-usuarios`  
**Estado de Implementación**: Implementado localmente / verificación Supabase pendiente (`AWAITING_EXTERNAL_VERIFICATION`)  

> Las tareas deben ejecutarse en orden. Cada casilla se marcará únicamente después de verificar sus criterios asociados.

---

## Fase 1: Configuración y modelo de datos

- [x] **T-1.1**: Documentar las variables públicas necesarias, las URL de sitio y las redirect URLs de confirmación/recuperación para desarrollo y producción, sin incluir claves reales en el repositorio.
- [x] **T-1.2**: Crear una migración SQL para `public.profiles` con `id uuid` como PK y FK a `auth.users(id) on delete cascade`, `full_name`, `avatar_url` y `created_at` con valor UTC por defecto.
- [x] **T-1.3**: Añadir la función y trigger seguros que creen exactamente un perfil por cada inserción en `auth.users`, copiando `full_name` desde `raw_user_meta_data`.
- [x] **T-1.4**: Habilitar RLS y crear políticas para que un usuario autenticado solo pueda leer y actualizar su propio perfil; verificar con dos identidades distintas que el acceso cruzado falle.

## Fase 2: Servicio y estado global de autenticación

- [x] **T-2.1**: Crear `src/api/authService.js` con operaciones de registro, inicio, cierre local, recuperación, actualización de contraseña y consulta del perfil propio.
- [x] **T-2.2**: Crear `src/context/AuthContext.jsx` y `AuthProvider` con los estados `session`, `user`, `profile`, `loading` y `authError`.
- [x] **T-2.3**: Implementar la restauración inicial de sesión y la suscripción a `onAuthStateChange`, incluyendo limpieza de la suscripción y manejo de los eventos de recuperación y actualización.
- [x] **T-2.4**: Implementar la carga y limpieza del perfil cuando cambie el usuario, evitando que datos del usuario anterior permanezcan visibles tras cerrar sesión.
- [x] **T-2.5**: Crear el hook `useAuth` con validación de uso dentro de `AuthProvider` y verificar los cambios de estado con eventos simulados.

## Fase 3: Validación y formularios

- [x] **T-3.1**: Crear utilidades puras de validación para correo, nombre completo, contraseña y confirmación, con pruebas para casos válidos y límites.
- [x] **T-3.2**: Crear `LoginForm.jsx` con campos accesibles, validación, estado de envío y enlace hacia recuperación de contraseña.
- [x] **T-3.3**: Crear `RegisterForm.jsx` con nombre completo, correo, contraseña, confirmación y tratamiento de registro con o sin confirmación de correo activa.
- [x] **T-3.4**: Crear `ForgotPasswordForm.jsx` que envíe el correo con la URL de retorno configurada y muestre siempre una confirmación neutral.
- [x] **T-3.5**: Crear `UpdatePasswordForm.jsx` para el evento `PASSWORD_RECOVERY`, validando la nueva contraseña y su confirmación antes de actualizarla.
- [x] **T-3.6**: Crear una capa de traducción de errores de Supabase a mensajes seguros en español, sin registrar contraseñas ni tokens.

## Fase 4: Integración, identidad visible y protección

- [x] **T-4.1**: Crear `AuthDialog.jsx` para alternar de forma accesible entre login, registro, recuperación y actualización de contraseña, con gestión y restitución del foco.
- [x] **T-4.2**: Crear `UserMenu.jsx` para mostrar avatar cuando exista, nombre completo o correo como fallback, y la acción de cerrar sesión.
- [x] **T-4.3**: Integrar el estado de visitante/autenticado en `Header.jsx` sin alterar las funciones públicas del catálogo.
- [x] **T-4.4**: Crear `RequireAuth.jsx` con estados diferenciados de restauración, acceso denegado y contenido autorizado.
- [x] **T-4.5**: Integrar una vista o acción privada mínima de cuenta para verificar el guard, sin añadir favoritos, reseñas u otra funcionalidad de negocio fuera del alcance.
- [x] **T-4.6**: Aplicar estilos Vanilla CSS responsive a diálogos, formularios, mensajes y menú de usuario utilizando los tokens existentes.

## Fase 5: Verificación y cierre

- [ ] **T-5.1**: Verificar manualmente registro, confirmación de correo cuando aplique, inicio de sesión, persistencia tras recarga y cierre de sesión.
- [ ] **T-5.2**: Verificar el flujo completo de recuperación desde la solicitud hasta el cambio efectivo de contraseña y posterior inicio de sesión.
- [x] **T-5.3**: Verificar que visitantes no accedan al contenido privado, que usuarios autenticados sí puedan hacerlo y que RLS impida el acceso al perfil de otro usuario.
- [x] **T-5.4**: Auditar accesibilidad por teclado, etiquetas, anuncios de errores, gestión de foco y experiencia responsive en móvil y escritorio.
- [x] **T-5.5**: Ejecutar `npm run lint` y resolver todos los errores.
- [x] **T-5.6**: Ejecutar `npm run build` y confirmar que la compilación de producción finalice correctamente.
