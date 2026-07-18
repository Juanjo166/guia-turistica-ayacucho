# Configuración de Supabase Authentication

## Variables públicas

La aplicación requiere estas variables en `.env.local` para desarrollo y en el gestor de secretos del proveedor de despliegue para producción:

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-key
```

Solo debe usarse la clave pública `anon`. Una clave `service_role`, `secret` o contraseña de base de datos nunca debe exponerse en una variable `VITE_*`.

## URL del sitio y redirecciones

En Supabase Dashboard, abrir **Authentication → URL Configuration** y configurar:

| Entorno | Site URL | Redirect URLs permitidas |
|---|---|---|
| Desarrollo | `http://localhost:5173` | `http://localhost:5173/**` |
| Producción | URL HTTPS pública de la aplicación | La misma URL con `/**` |

El flujo de recuperación regresa a `/actualizar-contrasena`. Por tanto, las URLs resultantes deben estar incluidas en la lista permitida, por ejemplo:

- `http://localhost:5173/actualizar-contrasena`
- `https://tu-dominio.example/actualizar-contrasena`

La URL real de recuperación se genera en el navegador desde `window.location.origin`; no se codifica un dominio de producción en el código.

## Base de datos

Aplicar en orden las migraciones de `supabase/migrations`. La migración de perfiles:

- crea `public.profiles`;
- activa Row Level Security;
- limita lectura y actualización al propietario;
- crea automáticamente un perfil después de registrar una identidad en `auth.users`.

Después de aplicar la migración, comprobar el registro con una cuenta de prueba antes de desplegar. Un fallo en el trigger de `auth.users` puede impedir altas nuevas.

## Confirmación de correo

La interfaz admite los dos modos de Supabase:

- con confirmación habilitada, muestra instrucciones y no presupone una sesión inmediata;
- sin confirmación, refleja la sesión entregada en el registro.

