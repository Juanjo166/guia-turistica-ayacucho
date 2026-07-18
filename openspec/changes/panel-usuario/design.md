# Diseño: Panel de Usuario

**Cambio**: `panel-usuario`  
**Estado**: Diseño propuesto  
**Stack**: React 19, Vite, JavaScript, Vanilla CSS y Supabase

---

## 1. Contexto actual

La aplicación ya dispone de:

- sesión y perfil mediante `AuthContext`;
- tabla `public.profiles` con `full_name` y `avatar_url`;
- ruta privada `/cuenta` protegida por `RequireAuth`;
- `UserMenu` que muestra avatar, nombre o correo;
- tablas privadas de favoritos e itinerarios;
- reseñas públicas con propiedad por usuario.

Este cambio ampliará esas piezas. No creará un segundo sistema de perfiles ni un proveedor de autenticación paralelo.

## 2. Decisiones arquitectónicas

### 2.1 Supabase como fuente de verdad

`public.profiles` seguirá siendo la fuente de verdad del nombre y avatar. El correo y la fecha de creación procederán de la identidad Auth, pero no serán editables desde el panel.

Después de actualizar el perfil, la respuesta confirmada deberá incorporarse al estado compartido de autenticación para que el panel y `UserMenu` permanezcan sincronizados sin requerir una recarga completa.

### 2.2 Actualización de perfil limitada

El servicio aceptará exclusivamente:

- `full_name` normalizado;
- `avatar_url` generado por el flujo de Storage.

No recibirá un `user_id` arbitrario desde componentes visuales ni permitirá modificar `created_at`, correo o campos de Auth. Toda actualización filtrará por el UUID de la sesión y dependerá además de RLS.

### 2.3 Avatares en Supabase Storage

Se creará o documentará un bucket `avatars`. Cada objeto seguirá una ruta estable:

```text
{auth.uid()}/avatar.{extension}
```

Decisiones:

- formatos permitidos: JPEG, PNG y WebP;
- tamaño máximo propuesto: 2 MiB;
- el nombre de archivo original no formará parte de la ruta;
- la extensión se derivará de un MIME permitido;
- la carga usará `upsert` sobre la ruta propia;
- las políticas de `storage.objects` comprobarán que la primera carpeta coincida con `auth.uid()`;
- ningún usuario podrá insertar, actualizar o eliminar archivos de otra carpeta.

El bucket podrá ser público únicamente para lectura de avatares, ya que `avatar_url` se utiliza directamente en imágenes. La documentación explicará esta visibilidad y no almacenará contenido sensible. Si el proyecto exige privacidad de objetos, se usarán URLs firmadas y un mecanismo de renovación; no se mezclarán ambos modelos.

### 2.4 Previsualización segura

La UI podrá crear una URL temporal con `URL.createObjectURL` para previsualizar el archivo antes de guardar. Deberá revocarla al reemplazarlo, cancelar o desmontar para evitar fugas de memoria.

La imagen nueva no se considerará persistida hasta que Storage y `profiles.avatar_url` se confirmen. Ante un fallo se conservará el perfil anterior.

### 2.5 Resúmenes filtrados por usuario

El panel consultará:

- total de `favorites` donde `user_id = auth.uid()`;
- total de `reviews` donde `user_id = auth.uid()`;
- total de `trip_plans` donde `user_id = auth.uid()`.

Las consultas usarán conteo exacto sin descargar filas completas cuando solo se necesite una cifra. Para la sección de reseñas se podrá solicitar una lista limitada de reseñas propias con el destino relacionado.

RLS seguirá siendo la barrera de autorización. Los filtros del frontend reducen datos y expresan intención, pero no sustituyen las políticas.

### 2.6 Carga coordinada y privacidad de sesión

El panel distinguirá la restauración de sesión de la carga de perfil/actividad. Cada solicitud quedará asociada al usuario activo mediante un identificador o token lógico. Al cambiar usuario o cerrar sesión:

- se invalidarán respuestas anteriores;
- se limpiarán perfil editable, preview, conteos, reseñas y mensajes;
- no se mostrará temporalmente información de la cuenta anterior.

### 2.7 Accesos rápidos

Se mostrarán tres acciones:

- **Favoritos** → `/favoritos`;
- **Mis viajes** → `/mis-viajes`;
- **Reseñas** → ancla estable `/cuenta#mis-resenas`.

La sección de reseñas mostrará el conteo y, cuando sea viable, las publicaciones recientes con el destino asociado. No se introducirá una ruta nueva de gestión de reseñas en este cambio.

## 3. Servicio de perfil y actividad

La capa de datos expondrá contratos equivalentes a:

```text
fetchAccountSummary(userId)
updateOwnProfile(userId, { fullName, avatarUrl })
uploadOwnAvatar(userId, file)
fetchOwnRecentReviews(userId, limit)
```

El servicio traducirá errores de:

- sesión ausente o vencida;
- RLS/autorización;
- validación de nombre;
- tipo o tamaño de archivo;
- Storage no configurado;
- red;
- error desconocido.

La UI no mostrará mensajes crudos de Supabase ni incluirá tokens, rutas internas innecesarias o UUID ajenos.

## 4. Estructura de `/cuenta`

La vista se organizará en:

1. encabezado del panel con identidad principal;
2. formulario de perfil con avatar y nombre completo;
3. resumen de actividad con tres tarjetas numéricas;
4. accesos rápidos;
5. sección `#mis-resenas` con resumen o publicaciones recientes;
6. estados accesibles de carga, éxito y error.

El correo será visible como dato de cuenta no editable. La fecha de registro podrá mostrarse si está disponible y se formateará para `es-PE`.

## 5. Validación

### Nombre completo

- eliminar espacios exteriores y colapsar espacios repetidos;
- exigir entre 2 y 80 caracteres;
- permitir letras Unicode, espacios, apóstrofos y guiones;
- asociar el error al campo sin depender solo del color.

### Avatar

- aceptar únicamente `image/jpeg`, `image/png` e `image/webp`;
- tamaño máximo 2 MiB;
- rechazar archivos vacíos;
- anunciar el archivo seleccionado y el error correspondiente;
- conservar texto alternativo significativo.

## 6. Estados de interfaz

Se diferenciarán:

- restaurando sesión;
- cargando panel;
- panel cargado;
- editando perfil;
- avatar seleccionado/no guardado;
- guardando datos;
- cargando avatar;
- éxito confirmado;
- error de validación;
- error recuperable con reintento;
- sesión vencida.

Mientras una operación esté pendiente, el panel impedirá envíos duplicados. Los mensajes de éxito usarán una región de estado y los errores una alerta.

## 7. Accesibilidad y responsive

- El panel tendrá un único `h1` y secciones etiquetadas.
- Campos y controles de archivo tendrán etiquetas e instrucciones asociadas.
- La imagen de avatar tendrá texto alternativo con la identidad disponible.
- Los mensajes dinámicos se anunciarán sin mover el foco inesperadamente.
- Las tarjetas de resumen incluirán texto, no solo números o iconos.
- Los accesos rápidos serán enlaces reales y operables con teclado.
- Desde 320 px, formulario, tarjetas y acciones se apilarán sin desplazamiento horizontal.
- Los controles táctiles conservarán tamaño suficiente y foco visible.
- Los estilos reutilizarán Vanilla CSS y los tokens existentes.

## 8. Seguridad

- `/cuenta` seguirá protegido y esperará la restauración de sesión.
- El cliente no utilizará `service_role`.
- RLS de `profiles` impedirá leer o actualizar otro perfil.
- Las políticas de Storage limitarán escritura y eliminación a la carpeta propia.
- El MIME y tamaño se validarán tanto en el cliente como mediante configuración del bucket cuando sea posible.
- No se registrarán tokens, contenido binario ni datos privados innecesarios.
- Los resúmenes nunca consultarán actividad de todos los usuarios.

## 9. Límites de integración

- No se cambiarán registro, login, recuperación, actualización de contraseña o logout.
- No se cambiarán contratos o RLS de favoritos, reseñas e itinerarios salvo las consultas propias requeridas.
- No se cambiarán catálogo, mapa, filtros, detalle o planificación.
- `UserMenu` conservará sus fallbacks actuales y solo recibirá el perfil confirmado actualizado.
- No se permitirá introducir URLs de avatar arbitrarias.

## 10. Estrategia de verificación

1. Aplicar la migración/configuración de Storage en un proyecto de prueba.
2. Verificar lectura y actualización del perfil con dos usuarios.
3. Verificar que cada usuario solo gestione objetos de su carpeta.
4. Probar formatos válidos, inválidos, archivo vacío y límite de tamaño.
5. Confirmar persistencia y sincronización con `UserMenu` después de recargar.
6. Comparar conteos del panel con las tablas reales.
7. Probar cero y múltiples favoritos, reseñas e itinerarios.
8. Verificar logout, cambio de usuario y respuestas tardías.
9. Auditar teclado, anuncios, foco y responsive desde 320 px.
10. Ejecutar pruebas automatizadas, `npm run lint` y `npm run build`.
