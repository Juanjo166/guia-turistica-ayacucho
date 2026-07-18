# Diseño: Autenticación de Usuarios

**Cambio**: `autenticacion-usuarios`  
**Estado**: Diseño propuesto  
**Stack**: React 19, Vite, JavaScript, Vanilla CSS y Supabase

---

## 1. Decisiones arquitectónicas

### 1.1 Supabase Auth como fuente de verdad

El cliente no almacenará contraseñas ni construirá tokens propios. Las operaciones de registro, inicio, cierre y recuperación se delegarán a `supabase.auth`. La aplicación conservará únicamente el objeto de sesión entregado por Supabase y los datos públicos del perfil asociado.

No habrá fallback mock para autenticación: si faltan credenciales de Supabase, los formularios se mostrarán deshabilitados con un error de configuración no sensible. Simular identidades locales produciría un comportamiento de seguridad distinto al de producción.

### 1.2 Estado global con React Context

Se creará `AuthProvider` como único propietario del estado:

```text
AuthProvider
├── session
├── user (derivado de session.user)
├── profile
├── loading
├── authError
├── signUp()
├── signIn()
├── signOut()
├── requestPasswordReset()
└── updatePassword()
```

Al montar:

1. Recupera la sesión inicial mediante el cliente de Supabase.
2. Se suscribe inmediatamente a `onAuthStateChange`.
3. Actualiza `session` ante `INITIAL_SESSION`, `SIGNED_IN`, `SIGNED_OUT`, `TOKEN_REFRESHED`, `PASSWORD_RECOVERY` y `USER_UPDATED`.
4. Consulta `profiles` cuando exista un usuario.
5. Cancela la suscripción al desmontarse.

Supabase gestiona la persistencia y renovación de sesión en el navegador. El contexto refleja ese estado; no duplica tokens en claves de almacenamiento propias.

### 1.3 Servicio de autenticación

`src/api/authService.js` encapsulará las llamadas de infraestructura:

- `signUp({ email, password, fullName })`
- `signIn({ email, password })`
- `signOut()`
- `requestPasswordReset(email, redirectTo)`
- `updatePassword(password)`
- `fetchOwnProfile(userId)`

Los componentes no llamarán directamente a `supabase.auth`. El servicio transformará errores técnicos conocidos en códigos internos estables; la capa de UI decidirá el mensaje en español.

### 1.4 Protección de contenido privado

Se implementará un componente `RequireAuth` para envolver vistas o acciones privadas:

```text
loading = true      → indicador de restauración; no renderizar contenido
session = null      → estado de acceso restringido + acción “Iniciar sesión”
session disponible  → renderizar children
```

Este guard mejora la navegación, pero no reemplaza la autorización de datos. Toda tabla privada deberá utilizar RLS. En este cambio se aplicará esa regla a `profiles`.

### 1.5 Presentación de formularios

La autenticación se presentará en un panel/modal accesible controlado desde la cabecera, con modos claramente separados:

- `sign-in`
- `sign-up`
- `forgot-password`
- `update-password` cuando Supabase emita `PASSWORD_RECOVERY`

El panel tendrá foco inicial, cierre con Escape cuando sea seguro, restitución del foco al disparador y bloqueo de envíos duplicados. El formulario de nueva contraseña no podrá cerrarse accidentalmente mientras una actualización esté en curso.

## 2. Flujo de datos

### Registro

```text
Formulario → validación local → authService.signUp
          → supabase.auth.signUp(email, password, metadata.full_name)
          → auth.users INSERT
          → trigger handle_new_user
          → public.profiles INSERT
          → mensaje de confirmación o sesión iniciada, según configuración
```

El comportamiento debe admitir ambas configuraciones válidas de Supabase: confirmación de correo habilitada (no hay sesión inmediata) o deshabilitada (sesión inmediata).

### Inicio y persistencia

```text
Formulario → signInWithPassword → sesión Supabase
          → onAuthStateChange → AuthProvider
          → consulta del perfil propio → cabecera autenticada

Recarga → sesión persistida por Supabase → INITIAL_SESSION
        → AuthProvider → perfil → interfaz autenticada
```

### Recuperación

```text
Correo → resetPasswordForEmail(redirectTo)
       → mensaje neutral
       → enlace de correo → aplicación
       → PASSWORD_RECOVERY → formulario de nueva contraseña
       → updateUser({ password }) → USER_UPDATED → confirmación
```

La URL de retorno deberá estar incluida en las redirect URLs permitidas del proyecto Supabase para desarrollo y producción.

## 3. Modelo de datos

### Tabla `public.profiles`

| Columna | Tipo | Restricciones | Uso |
|---|---|---|---|
| `id` | `uuid` | PK, NOT NULL, FK a `auth.users(id)`, `ON DELETE CASCADE` | Identidad única, igual al usuario Auth. |
| `full_name` | `text` | nullable; longitud validada por aplicación y constraint | Nombre visible del usuario. |
| `avatar_url` | `text` | nullable | URL de avatar; no incluye subida de archivo en este cambio. |
| `created_at` | `timestamptz` | NOT NULL, default UTC actual | Auditoría de creación. |

### Migración prevista

La implementación creará una migración SQL equivalente a:

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text check (full_name is null or char_length(full_name) between 2 and 80),
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now())
);
```

También incluirá:

- RLS habilitada en `public.profiles`;
- política `SELECT` para `authenticated` con `(select auth.uid()) = id`;
- política `UPDATE` para `authenticated` con la misma condición en `USING` y `WITH CHECK`;
- función `public.handle_new_user()` con `security definer set search_path = ''`;
- trigger `after insert on auth.users` que inserte `id` y `raw_user_meta_data ->> 'full_name'`;
- ausencia de políticas públicas para `anon`.

No se permitirá que el cliente cambie `id` ni `created_at`. La eliminación del perfil se realizará únicamente como cascada de `auth.users`, funcionalidad fuera de la interfaz de esta iteración.

## 4. Componentes previstos

```text
App
├── AuthProvider
│   ├── Header
│   │   ├── AuthButton (visitante)
│   │   └── UserMenu (autenticado)
│   ├── contenido público actual
│   ├── RequireAuth
│   │   └── PrivateAccountSummary
│   └── AuthDialog
│       ├── LoginForm
│       ├── RegisterForm
│       ├── ForgotPasswordForm
│       └── UpdatePasswordForm
```

Los formularios compartirán componentes visuales y utilidades de validación, pero conservarán responsabilidades separadas para evitar estados condicionales difíciles de mantener.

## 5. Validación

| Campo | Regla |
|---|---|
| Correo | Obligatorio, sin espacios exteriores y con formato de correo válido. |
| Contraseña de acceso | Obligatoria. No se transformará ni recortará. |
| Nueva contraseña/registro | Mínimo 8 caracteres; debe incluir letras y números. |
| Confirmación | Debe coincidir exactamente con la contraseña. |
| Nombre completo | Obligatorio al registrar; de 2 a 80 caracteres tras normalizar espacios. |

Las reglas del cliente complementan, pero no sustituyen, las políticas configuradas en Supabase. Cada error se asociará al campo correspondiente mediante `aria-describedby`; el resumen de servidor utilizará `role="alert"`.

## 6. Manejo de errores

Los mensajes no expondrán respuestas internas, tokens ni información que permita enumerar usuarios.

| Situación | Mensaje de UI esperado |
|---|---|
| Credenciales inválidas | “El correo o la contraseña no son correctos.” |
| Correo sin confirmar | “Confirma tu correo antes de iniciar sesión.” |
| Correo ya registrado | Mensaje neutral que invite a iniciar sesión o recuperar acceso. |
| Recuperación solicitada | “Si existe una cuenta asociada, recibirás un enlace de recuperación.” |
| Red no disponible | “No pudimos conectar. Revisa tu conexión e inténtalo nuevamente.” |
| Configuración ausente | “La autenticación no está disponible en este entorno.” |
| Error no reconocido | “Ocurrió un problema al autenticarte. Inténtalo nuevamente.” |

Los detalles técnicos podrán enviarse a `console.error` únicamente en desarrollo y nunca incluirán contraseñas.

## 7. Seguridad

- Solo se expondrá la clave pública/anon de Supabase en Vite.
- No se almacenarán contraseñas, access tokens o refresh tokens en estado persistente propio.
- La autorización de datos se aplicará con RLS, no únicamente ocultando componentes.
- Las respuestas de recuperación serán neutrales.
- Los datos editables de `user_metadata` no se utilizarán para autorizar acciones.
- La sesión se tratará como indeterminada mientras `loading` sea verdadero.
- Los enlaces de recuperación solo redirigirán a orígenes configurados en Supabase.

## 8. Accesibilidad y experiencia

- Etiquetas visibles y asociación explícita entre `label`, campo, ayuda y error.
- `autocomplete="email"`, `current-password`, `new-password` y `name` según corresponda.
- Gestión de foco en diálogos y después de errores.
- Estados de carga anunciados mediante `aria-live`.
- Botones deshabilitados durante solicitudes en curso.
- Contraste, tamaños táctiles y breakpoints coherentes con el diseño existente.
- Los mensajes no dependerán únicamente del color.

## 9. Estrategia de verificación

1. Pruebas de validadores como funciones puras.
2. Pruebas del contexto simulando eventos de sesión de Supabase.
3. Pruebas de integración manual de registro, confirmación, login, recarga, logout y recuperación.
4. Prueba de RLS con dos usuarios distintos para impedir lectura o actualización cruzada.
5. Verificación de teclado, foco, lector de pantalla básico y responsive.
6. Ejecución final de lint y build.

## 10. Referencias técnicas

- [Supabase Auth: gestión de datos de usuario y perfiles](https://supabase.com/docs/guides/auth/managing-user-data)
- [Supabase JavaScript: eventos de cambio de autenticación](https://supabase.com/docs/reference/javascript/auth-onauthstatechange)
- [Supabase JavaScript: registro con correo y contraseña](https://supabase.com/docs/reference/javascript/auth-signup)
- [Supabase JavaScript: recuperación de contraseña](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail)
- [Supabase Database: Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
