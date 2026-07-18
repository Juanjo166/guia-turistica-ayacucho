# Especificación: Panel de Usuario

**Cambio**: `panel-usuario`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)

---

## 1. Propósito

Definir el comportamiento observable, persistencia y restricciones de seguridad para que cada usuario autenticado consulte su identidad, actualice nombre y avatar, y visualice un resumen privado de favoritos, reseñas e itinerarios. Los términos **DEBE**, **NO DEBE** y **DEBERÁ** expresan requisitos obligatorios.

## 2. Requisitos funcionales

### RF-ACCOUNT-01: Ruta privada

- El sistema DEBE proporcionar el panel en `/cuenta`.
- La ruta DEBE permanecer protegida mediante el mecanismo de autenticación existente.
- La vista DEBE esperar a que termine la restauración de sesión antes de autorizar o restringir.
- Un visitante NO DEBE recibir consultas de perfil o actividad privada.
- Un visitante DEBE disponer de una acción para iniciar sesión.

#### Escenario: acceso sin sesión

- **DADO** un visitante,
- **CUANDO** abre `/cuenta`,
- **ENTONCES** no se muestran datos personales,
- **Y** se ofrece iniciar sesión.

### RF-ACCOUNT-02: Datos del usuario

- El panel DEBE mostrar el nombre completo del perfil cuando exista.
- DEBE mostrar el correo de la identidad autenticada como dato no editable.
- DEBE mostrar el avatar persistido o un fallback de iniciales.
- PUEDE mostrar la fecha de registro si está disponible.
- Los datos DEBEN corresponder exclusivamente a la sesión actual.

#### Escenario: perfil cargado

- **DADO** un usuario con nombre y avatar,
- **CUANDO** abre `/cuenta`,
- **ENTONCES** reconoce ambos datos y su correo,
- **Y** ningún dato de otra cuenta aparece en la vista.

### RF-ACCOUNT-03: Editar nombre completo

- El usuario DEBE poder editar su propio `full_name`.
- El valor DEBE normalizar espacios exteriores y repetidos.
- DEBE contener entre 2 y 80 caracteres.
- La actualización DEBE filtrar por el UUID de la sesión y depender de RLS.
- El sistema NO DEBE permitir modificar el `id`, correo o fecha de creación.
- El nombre actualizado DEBE reflejarse en el panel y `UserMenu` después de confirmarse.

#### Escenario: actualización correcta

- **DADO** un usuario autenticado con un nombre anterior,
- **CUANDO** guarda un nombre válido,
- **ENTONCES** `public.profiles.full_name` se actualiza,
- **Y** el panel y menú muestran el nuevo nombre,
- **Y** se anuncia un mensaje de éxito.

### RF-ACCOUNT-04: Editar avatar

- El usuario DEBE poder seleccionar una imagen JPEG, PNG o WebP.
- El archivo DEBE ser mayor que cero y no superar 2 MiB.
- La UI DEBE mostrar una previsualización antes o durante el guardado.
- La carga DEBE utilizar una ruta propia derivada de `auth.uid()`.
- Tras cargar, `profiles.avatar_url` DEBE guardar la URL confirmada.
- El avatar actualizado DEBE aparecer en el panel y `UserMenu`.
- El usuario NO DEBE poder escribir o eliminar objetos de otra carpeta.

#### Escenario: avatar válido

- **DADO** un archivo WebP válido menor de 2 MiB,
- **CUANDO** el usuario guarda el perfil,
- **ENTONCES** Storage conserva el objeto bajo su carpeta,
- **Y** el perfil referencia la imagen,
- **Y** la previsualización pasa a estado confirmado.

#### Escenario: archivo inválido

- **DADO** un archivo ejecutable o una imagen mayor de 2 MiB,
- **CUANDO** se selecciona como avatar,
- **ENTONCES** no se carga a Storage,
- **Y** se muestra un error específico y accesible.

### RF-ACCOUNT-05: Resumen de favoritos

- El panel DEBE mostrar el total exacto de favoritos del usuario actual.
- La consulta DEBE filtrar por `user_id` y depender de RLS.
- Un total cero DEBE representarse como un estado válido, no como error.
- La tarjeta DEBE enlazar a `/favoritos`.

### RF-ACCOUNT-06: Resumen de reseñas

- El panel DEBE mostrar el total exacto de reseñas publicadas por el usuario actual.
- DEBE proporcionar un acceso rápido a `/cuenta#mis-resenas`.
- La sección `#mis-resenas` DEBE distinguir carga, vacío, error y contenido.
- Cuando muestre reseñas recientes, cada elemento DEBE identificar el destino, calificación y comentario de forma resumida.
- El panel NO DEBE permitir editar reseñas fuera del flujo existente del detalle.

### RF-ACCOUNT-07: Resumen de itinerarios

- El panel DEBE mostrar el total exacto de planes en `trip_plans` del usuario actual.
- La consulta DEBE filtrar por `user_id` y depender de RLS.
- La tarjeta DEBE enlazar a `/mis-viajes`.
- El resumen NO DEBE descargar todos los elementos de cada itinerario.

#### Escenario: actividad personal

- **DADO** un usuario con 3 favoritos, 2 reseñas y 1 itinerario,
- **CUANDO** carga el panel,
- **ENTONCES** las tarjetas muestran 3, 2 y 1 respectivamente,
- **Y** ningún registro de otro usuario altera esos conteos.

### RF-ACCOUNT-08: Accesos rápidos

- El panel DEBE mostrar accesos etiquetados a Favoritos, Mis viajes y Reseñas.
- Favoritos DEBE navegar a `/favoritos`.
- Mis viajes DEBE navegar a `/mis-viajes`.
- Reseñas DEBE navegar a la sección estable `#mis-resenas` del panel.
- Los accesos DEBEN ser enlaces reales, funcionar con teclado y conservar nombres comprensibles sin iconos.

### RF-ACCOUNT-09: Estados y mensajes

- El panel DEBE diferenciar restauración de sesión, carga, contenido y error.
- El formulario DEBE diferenciar cambios sin guardar, carga de avatar, guardado y éxito.
- Mientras se guarda, NO DEBE enviarse una segunda operación.
- Los errores recuperables DEBEN ofrecer reintento.
- Los mensajes de éxito DEBEN anunciarse mediante una región de estado.
- Los errores DEBEN anunciarse como alerta.
- Ningún mensaje DEBE revelar SQL, tokens, rutas privadas o detalles internos de Supabase.

### RF-ACCOUNT-10: Persistencia y sincronización

- Nombre y avatar DEBEN persistir después de recargar.
- El estado compartido DEBE actualizarse con la respuesta confirmada.
- Si la operación falla, el perfil anterior DEBE permanecer visible y utilizable.
- Una respuesta tardía de otra sesión NO DEBE actualizar el panel.
- Al cerrar sesión o cambiar de usuario se DEBEN limpiar formulario, preview, conteos y reseñas privadas.

### RF-ACCOUNT-11: Preservación de funcionalidades actuales

- El cambio NO DEBE alterar registro, login, recuperación, actualización de contraseña o logout.
- NO DEBE cambiar las operaciones o RLS de favoritos, reseñas e itinerarios.
- NO DEBE modificar catálogo, filtros, mapa, modal o planificador salvo la navegación existente hacia `/cuenta`.
- `UserMenu` DEBE conservar avatar, nombre/correo fallback y enlaces actuales.
- La ruta `/cuenta` DEBE conservar su comportamiento protegido.

## 3. Contrato obligatorio de datos

### `public.profiles`

El cambio reutilizará:

| Campo | Uso |
|---|---|
| `id` | UUID inmutable, PK/FK hacia `auth.users(id)`. |
| `full_name` | Nombre completo validado, entre 2 y 80 caracteres. |
| `avatar_url` | URL generada por el flujo de Storage, no entrada arbitraria. |
| `created_at` | Dato de solo lectura. |

- La actualización DEBE afectar una fila cuyo `id` sea `auth.uid()`.
- El cliente NO DEBE utilizar `service_role`.
- RLS DEBE impedir lectura o actualización cruzada.

### Bucket `avatars`

- Nombre obligatorio: `avatars`.
- Tamaño máximo: 2 MiB.
- MIME permitidos: `image/jpeg`, `image/png`, `image/webp`.
- Ruta de escritura: `{auth.uid()}/avatar.{ext}`.
- Un usuario autenticado solo DEBE insertar, actualizar y eliminar dentro de su primera carpeta.
- La lectura pública, si se elige, DEBE limitarse a avatares y quedar documentada.
- No se DEBEN almacenar tokens, documentos personales u otros archivos en este bucket.

## 4. Requisitos de seguridad

### RS-ACCOUNT-01: Perfil propio

- `SELECT` y `UPDATE` de perfiles DEBEN restringirse mediante `(select auth.uid()) = id` o condición equivalente.
- No se DEBE permitir cambiar `id`.
- La autorización NO DEBE depender solo de campos ocultos o deshabilitados en la UI.

### RS-ACCOUNT-02: Storage propio

- Las políticas de escritura DEBEN comprobar que `(storage.foldername(name))[1] = (select auth.uid())::text` o equivalente.
- Un usuario NO DEBE sobrescribir, actualizar ni eliminar un objeto bajo el UUID de otro usuario.
- El bucket DEBE rechazar tamaño o MIME no permitidos mediante configuración, además de la validación cliente.

### RS-ACCOUNT-03: Resúmenes privados

- Favoritos e itinerarios DEBEN consultarse únicamente bajo las políticas privadas existentes.
- Las reseñas propias DEBEN filtrarse por `user_id = auth.uid()` aunque su lectura general sea pública.
- Ningún resumen DEBE descargar actividad completa de todos los usuarios para filtrarla en memoria.

#### Escenario: aislamiento entre usuarios

- **DADO** dos usuarios A y B con perfiles y actividad diferentes,
- **CUANDO** A consulta el panel o intenta mutar recursos de B,
- **ENTONCES** solo recibe sus datos,
- **Y** Supabase rechaza las mutaciones cruzadas.

## 5. Requisitos no funcionales

### RNF-ACCOUNT-01: Accesibilidad

- La página DEBE tener un único título principal y secciones etiquetadas.
- Los campos DEBEN tener etiquetas, instrucciones y errores asociados.
- Avatar y fallback DEBEN tener alternativas textuales apropiadas.
- Éxito, error y carga DEBEN anunciarse sin depender solo del color.
- Todos los controles y accesos DEBEN funcionar con teclado y mostrar foco visible.

### RNF-ACCOUNT-02: Responsividad

- La vista DEBE funcionar desde 320 px.
- Formulario, tarjetas y accesos DEBEN apilarse cuando no exista ancho suficiente.
- La imagen y preview NO DEBEN deformarse ni desbordarse.
- No DEBE existir desplazamiento horizontal obligatorio.
- Los controles táctiles DEBEN conservar un área suficiente.

### RNF-ACCOUNT-03: Rendimiento

- Los conteos DEBEN usar consultas agregadas con conteo exacto.
- La lista de reseñas recientes DEBE tener un límite explícito.
- La imagen NO DEBE cargarse a Storage hasta que supere la validación cliente.
- Re-renders ordinarios NO DEBEN repetir consultas o cargas.

### RNF-ACCOUNT-04: Mantenibilidad

- Las llamadas a Supabase DEBEN permanecer fuera de componentes presentacionales.
- Validaciones y traducción de errores DEBEN ser utilidades puras.
- La UI DEBE consumir contratos normalizados.
- Migración, bucket y políticas DEBEN ser reproducibles desde el repositorio.

### RNF-ACCOUNT-05: Privacidad de sesión

- Tras logout no DEBEN permanecer datos, conteos, previews ni mensajes del usuario anterior.
- Las URLs temporales DEBEN revocarse.
- Respuestas tardías DEBEN descartarse después de un cambio de identidad.
- Los logs NO DEBEN incluir tokens, archivos o datos privados innecesarios.

## 6. Criterios globales de aceptación

El cambio se considerará terminado únicamente cuando:

1. `/cuenta` continúe protegido y muestre solo la identidad actual;
2. nombre y avatar válidos se actualicen en Supabase y persistan tras recargar;
3. el menú de usuario se sincronice con el perfil confirmado;
4. archivos inválidos se rechacen antes de Storage;
5. favoritos, reseñas e itinerarios muestren conteos exactos del usuario;
6. Favoritos, Mis viajes y Reseñas tengan accesos rápidos funcionales;
7. RLS y Storage impidan acceso o mutación cruzada entre dos usuarios;
8. carga, éxito y error sean accesibles y recuperables;
9. la vista funcione desde 320 px;
10. las funcionalidades existentes mantengan su comportamiento;
11. pruebas automatizadas, `npm run lint` y `npm run build` finalicen correctamente.
