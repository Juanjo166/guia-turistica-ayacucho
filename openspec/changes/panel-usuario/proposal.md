# Propuesta de Cambio: Panel de Usuario

**Identificador**: `panel-usuario`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-15  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Ampliar la ruta privada `/cuenta` para convertirla en un panel personal donde cada usuario autenticado pueda consultar sus datos, editar su nombre completo y avatar, y revisar un resumen de sus destinos favoritos, reseñas publicadas e itinerarios creados.

El panel reutilizará la sesión, `public.profiles`, favoritos, reseñas e itinerarios existentes. Las actualizaciones se persistirán en Supabase y respetarán las políticas RLS actuales o las ampliaciones estrictamente necesarias para el almacenamiento del avatar.

## 2. Motivación

La vista de cuenta actual demuestra que la autenticación y la protección de rutas funcionan, pero presenta información mínima y no permite administrar la identidad visible. A medida que se incorporaron favoritos, reseñas e itinerarios, el usuario necesita un punto central para reconocer su actividad y acceder rápidamente a sus contenidos.

El panel permitirá:

- consultar la identidad asociada a la sesión;
- mantener actualizado el nombre y avatar del perfil;
- comprender de un vistazo la actividad personal;
- navegar rápidamente a Favoritos, Mis viajes y la sección de reseñas;
- conservar privacidad y aislamiento mediante Supabase.

## 3. Objetivo

Proporcionar un panel de cuenta privado, responsivo y accesible que centralice la identidad y actividad del usuario, permita actualizar el perfil de forma segura y reutilice las capacidades existentes sin modificar sus comportamientos.

## 4. Alcance

### Incluido

1. Vista protegida `/cuenta` basada en `RequireAuth`.
2. Presentación de nombre completo, correo, avatar y fecha de registro disponibles.
3. Edición validada del nombre completo.
4. Selección, previsualización y carga de avatar en Supabase Storage.
5. Persistencia de `full_name` y `avatar_url` en `public.profiles`.
6. Resumen cuantitativo de favoritos, reseñas e itinerarios propios.
7. Sección o resumen navegable de reseñas publicadas por el usuario.
8. Accesos rápidos a `/favoritos`, `/mis-viajes` y las reseñas del panel.
9. Estados diferenciados de restauración, carga, guardado, carga de avatar, éxito y error.
10. Limpieza inmediata de datos privados al cerrar sesión o cambiar de usuario.
11. Diseño responsivo y accesible desde 320 px.
12. Pruebas automatizadas, verificación RLS/Storage y revisión de regresión.

### Fuera de alcance

- Cambiar correo electrónico o contraseña desde este panel.
- Eliminar la cuenta o exportar todos los datos personales.
- Editar favoritos, reseñas o itinerarios directamente desde las tarjetas de resumen.
- Crear una red social, seguidores o perfiles públicos.
- Recortar imágenes mediante un editor avanzado.
- Alojar avatares externos mediante URLs introducidas libremente.
- Panel administrativo para consultar perfiles de otros usuarios.
- Modificar los flujos de registro, login, confirmación o recuperación.
- Rediseñar Favoritos, Mis viajes, catálogo, mapa o modal de detalle.

## 5. Historias de usuario

- **US-ACCOUNT-01 — Consultar identidad**: Como usuario autenticado, quiero ver mis datos para confirmar qué cuenta está activa.
- **US-ACCOUNT-02 — Editar nombre**: Como usuario, quiero actualizar mi nombre completo para que mi identidad visible sea correcta.
- **US-ACCOUNT-03 — Editar avatar**: Como usuario, quiero elegir una imagen de perfil para reconocer mi cuenta fácilmente.
- **US-ACCOUNT-04 — Resumen personal**: Como usuario, quiero ver cuántos favoritos, reseñas e itinerarios tengo.
- **US-ACCOUNT-05 — Accesos rápidos**: Como usuario, quiero navegar directamente a mis contenidos personales.
- **US-ACCOUNT-06 — Confirmación**: Como usuario, quiero saber si los cambios se guardaron o requieren corrección/reintento.

## 6. Impacto esperado

### Supabase

- Reutilización de `public.profiles` y su RLS por propietario.
- Operación de actualización limitada a `full_name` y `avatar_url`.
- Bucket `avatars` y políticas para que cada usuario gestione únicamente archivos dentro de su carpeta.
- Consultas agregadas o independientes, siempre filtradas por la sesión, para favoritos, reseñas e itinerarios.

### Frontend

- Evolución de `AccountPage` a panel completo.
- Servicio de perfil para actualizar datos y cargar avatar.
- Estado coordinado para perfil, resúmenes y operaciones pendientes.
- Tarjetas de actividad y accesos rápidos.
- Sincronización inmediata del avatar/nombre con `UserMenu` después de guardar.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Usuario modifica otro perfil | RLS por `auth.uid()` y filtro explícito por sesión. |
| Usuario sobrescribe avatar ajeno | Ruta obligatoria `{user_id}/avatar.{ext}` y políticas de Storage basadas en la primera carpeta. |
| Archivo malicioso o excesivo | Validar MIME, extensión y tamaño antes de cargar; limitar tipos en el bucket. |
| Avatar anterior queda huérfano | Usar una ruta estable por usuario o eliminar de forma segura el objeto reemplazado. |
| Resúmenes mezclan usuarios | Consultas filtradas y pruebas con dos identidades. |
| Estado visual queda desactualizado | Actualizar el contexto de autenticación con la respuesta confirmada. |
| Respuesta tardía después de logout | Invalidar solicitudes por usuario y limpiar estado privado. |
| Fallo parcial entre Storage y perfil | Mantener el perfil anterior y mostrar reintento; compensar el archivo nuevo cuando sea seguro. |

## 8. Criterios de éxito

1. Solo un usuario autenticado accede a `/cuenta`.
2. El panel muestra exclusivamente los datos de la sesión actual.
3. Nombre y avatar se actualizan y persisten después de recargar.
4. El avatar actualizado aparece también en el menú de usuario.
5. Los conteos de favoritos, reseñas e itinerarios coinciden con Supabase.
6. Los accesos rápidos conducen a las vistas o secciones correctas.
7. RLS y Storage impiden leer datos privados o mutar perfiles/archivos ajenos.
8. Carga, éxito, validación y errores se comunican de forma accesible.
9. La vista funciona desde 320 px.
10. Las funcionalidades actuales mantienen su comportamiento.
11. Pruebas, lint y build pasan durante la futura implementación.
