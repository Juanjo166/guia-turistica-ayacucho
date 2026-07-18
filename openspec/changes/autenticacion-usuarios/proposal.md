# Propuesta de Cambio: Autenticación de Usuarios

**Identificador**: `autenticacion-usuarios`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-14  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Incorporar autenticación de usuarios mediante **Supabase Authentication** para que los visitantes puedan crear una cuenta con correo y contraseña, iniciar y cerrar sesión, recuperar su contraseña y conservar una sesión válida entre recargas. La aplicación mostrará la identidad del usuario autenticado y dispondrá de un mecanismo reutilizable para impedir el acceso no autorizado a vistas o acciones privadas.

El cambio incluye una tabla pública `profiles`, vinculada uno a uno con `auth.users`, destinada únicamente a los datos de presentación que la aplicación necesita exponer de forma controlada: nombre completo, avatar y fecha de creación.

## 2. Motivación

El catálogo actual puede utilizarse sin identidad de usuario. Sin embargo, funcionalidades privadas presentes o futuras —por ejemplo, preferencias, favoritos o edición del perfil— necesitan una fuente confiable de identidad y autorización. Implementar esta base como un cambio independiente permite:

- centralizar el estado de autenticación;
- evitar que cada componente gestione sesiones por separado;
- proteger datos privados con Row Level Security, además de los controles de interfaz;
- ofrecer recuperación de acceso y mensajes de error comprensibles;
- preparar la aplicación para funciones personalizadas posteriores sin implementarlas en este cambio.

## 3. Alcance

### Incluido

1. Registro mediante correo, contraseña, confirmación de contraseña y nombre completo.
2. Inicio de sesión con correo y contraseña.
3. Cierre de la sesión activa.
4. Restauración y actualización reactiva de la sesión de Supabase.
5. Solicitud de recuperación por correo y establecimiento de una nueva contraseña.
6. Guard reutilizable para vistas o acciones que requieran autenticación.
7. Visualización del nombre, correo o avatar del usuario autenticado.
8. Validación accesible de formularios antes de enviar solicitudes.
9. Estados de carga, éxito y errores de autenticación en español.
10. Creación y protección mediante RLS de `public.profiles`, relacionada con `auth.users`.

### Fuera de alcance

- Inicio de sesión social, OAuth, teléfono, magic links o acceso anónimo.
- Autenticación multifactor.
- Roles administrativos o un sistema de permisos por rol.
- Edición avanzada, recorte o subida de avatares a Supabase Storage.
- Eliminación de cuentas.
- Favoritos, reseñas privadas u otras funciones de negocio que consuman la identidad.
- Backend propio o exposición de claves secretas/service role en el navegador.

## 4. Historias de usuario

- **US-AUTH-01 — Registro**: Como visitante, quiero registrarme con mi correo y contraseña para disponer de una identidad en la aplicación.
- **US-AUTH-02 — Inicio de sesión**: Como usuario registrado, quiero iniciar sesión para acceder a funciones privadas.
- **US-AUTH-03 — Persistencia**: Como usuario autenticado, quiero conservar mi sesión al recargar la página para no identificarme repetidamente.
- **US-AUTH-04 — Recuperación**: Como usuario que olvidó su contraseña, quiero recibir un enlace seguro para establecer una nueva.
- **US-AUTH-05 — Cierre de sesión**: Como usuario autenticado, quiero cerrar mi sesión desde la cabecera.
- **US-AUTH-06 — Identidad visible**: Como usuario autenticado, quiero ver mi nombre o correo para confirmar con qué cuenta estoy usando la aplicación.
- **US-AUTH-07 — Acceso protegido**: Como propietario de una cuenta, quiero que mis vistas y datos privados no sean accesibles por visitantes ni por otros usuarios.

## 5. Impacto esperado

### Frontend

- Contexto global de autenticación y hooks asociados.
- Servicio que encapsula las operaciones públicas de Supabase Auth.
- Formularios y vistas de registro, inicio de sesión y recuperación.
- Estado autenticado en la cabecera y guard de contenido privado.
- Estilos Vanilla CSS coherentes con el sistema visual existente.

### Supabase

- Migración para `public.profiles`.
- Clave foránea hacia `auth.users(id)` con eliminación en cascada.
- Trigger para crear el perfil tras el alta en Auth.
- RLS y políticas de lectura/actualización por propietario.
- Configuración de las URL permitidas para confirmación y recuperación.

## 6. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Exposición de datos de otros perfiles | RLS basada en `auth.uid() = id`; ninguna consulta global desde el cliente. |
| Desincronización entre Auth y React | Una única suscripción `onAuthStateChange` en `AuthProvider`, limpiada al desmontarse. |
| Trigger defectuoso que impida registros | Migración versionada y prueba explícita de alta y rollback antes del despliegue. |
| Enumeración de cuentas mediante recuperación | Mensaje neutral tanto si el correo existe como si no. |
| Acceso aparente durante la restauración | Estado inicial `loading`; el guard no decide hasta resolver la sesión. |
| Claves privilegiadas en el navegador | Solo se utilizarán `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`; nunca una clave secreta. |

## 7. Criterios de éxito

1. Un visitante puede registrarse, confirmar su correo cuando el proyecto lo exija e iniciar sesión.
2. La sesión continúa disponible después de recargar la aplicación.
3. El cierre de sesión elimina el estado autenticado de la interfaz.
4. El flujo de recuperación permite establecer una contraseña nueva mediante el enlace enviado.
5. Un visitante no puede abrir contenido privado y recibe una invitación a iniciar sesión.
6. Cada alta genera exactamente un perfil con el mismo UUID de `auth.users`.
7. Un usuario solo puede leer o actualizar su propio perfil mediante la API pública.
8. Los formularios anuncian errores de validación y de servidor sin bloquear la aplicación.

