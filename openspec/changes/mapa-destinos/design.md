# Diseño: Mapa de Destinos

**Cambio**: `mapa-destinos`  
**Estado**: Diseño propuesto  
**Stack**: React 19, Vite, JavaScript, Vanilla CSS, Leaflet y Supabase

---

## 1. Decisiones arquitectónicas

### 1.1 Leaflet con OpenStreetMap

Leaflet administrará el mapa, los marcadores, los popups, los límites y los controles. Las teselas procederán de OpenStreetMap mediante HTTPS y conservarán la atribución exigida por el proveedor.

No se incorporará una API comercial ni una clave cartográfica. La implementación respetará la política de uso de teselas de OpenStreetMap y evitará precarga masiva, scraping o descarga sin conexión.

### 1.2 Integración imperativa encapsulada

Leaflet administra nodos del DOM de forma imperativa. Se encapsulará en un componente responsable de:

- crear una sola instancia de mapa;
- añadir y retirar la capa de teselas;
- sincronizar marcadores cuando cambien los destinos;
- ajustar límites después de crear los marcadores;
- invalidar el tamaño cuando el contenedor ya tenga dimensiones;
- eliminar mapa, listeners, capas y marcadores al desmontarse.

El resto de React interactuará mediante propiedades y callbacks. No almacenará objetos Leaflet en estado global serializable.

### 1.3 Contrato de coordenadas

Cada destino podrá exponer:

```text
latitude:  número entre -90 y 90
longitude: número entre -180 y 180
```

Las coordenadas se persistirán como `double precision` o un tipo numérico equivalente sin redondeo destructivo. La migración añadirá checks de rango. Los destinos iniciales deberán quedar georreferenciados antes de hacer las columnas obligatorias; si la migración se ejecuta por etapas, primero se añadirán como anulables, se poblarán y validarán, y solo después se decidirá `NOT NULL`.

El servicio normalizará strings numéricos de Supabase a `Number` y descartará coordenadas no finitas o fuera de rango exclusivamente para la representación cartográfica.

### 1.4 Centro y ajuste de límites

El mapa se creará inicialmente con un centro de referencia en la ciudad de Ayacucho y un zoom regional seguro. Este estado será visible durante la carga o si no existen coordenadas válidas.

Después de crear los marcadores:

- con dos o más ubicaciones se ejecutará `fitBounds` con padding responsivo y zoom máximo;
- con una ubicación se centrará el mapa en ella sin acercamiento excesivo;
- sin ubicaciones se conservará el centro de Ayacucho.

El ajuste ocurrirá después de que Leaflet conozca el tamaño real del contenedor.

### 1.5 Popups y React

Cada marcador abrirá un popup con:

- imagen segura y texto alternativo;
- nombre del destino;
- categoría;
- botón **Ver detalles**;
- enlace **Cómo llegar**.

Se evitará interpolar HTML no confiable. La implementación utilizará nodos construidos de forma segura, contenido React montado con ciclo de vida controlado o una estrategia equivalente sin `innerHTML` con datos sin escapar.

Al activar **Ver detalles**, la vista conservará el mapa montado y abrirá el `DestinationDetailModal` existente. Al cerrar el modal se restituirá el foco al control que lo abrió.

### 1.6 Indicaciones externas

La acción **Cómo llegar** abrirá una URL externa compatible con OpenStreetMap basada únicamente en latitud y longitud normalizadas. La URL no incluirá datos privados ni requerirá geolocalizar al usuario.

El enlace:

- abrirá en una pestaña nueva;
- usará `target="_blank"` y `rel="noopener noreferrer"`;
- tendrá un nombre accesible que incluya el destino;
- indicará visualmente que conduce a un sitio externo.

### 1.7 Reutilización del detalle

El mapa y el catálogo usarán la misma fuente de destinos y el mismo modal. El detalle añadirá un bloque de ubicación con texto, coordenadas cuando aporten valor y **Cómo llegar**. No duplicará la lógica de reseñas, autenticación o planificación.

## 2. Datos y migración

### 2.1 Columnas propuestas

| Campo | Tipo | Requisitos |
|---|---|---|
| `latitude` | `double precision` | Coordenada válida entre -90 y 90. |
| `longitude` | `double precision` | Coordenada válida entre -180 y 180. |

La migración deberá:

1. confirmar que `public.destinations` existe;
2. añadir las columnas de forma reproducible;
3. poblar coordenadas para cada destino inicial usando su ID estable;
4. comprobar que no queden pares incompletos;
5. añadir checks de rango;
6. documentar las columnas;
7. no alterar políticas RLS ni privilegios públicos existentes.

Las coordenadas serán públicas porque describen atractivos turísticos públicos y forman parte del `SELECT` existente de destinos.

### 2.2 Datos locales

`mockDestinations` incluirá los mismos campos para que el mapa pueda representarse de forma coherente cuando Supabase no esté configurado o el servicio utilice su fallback actual.

## 3. Vista `/mapa`

La ruta pública se integrará con el mecanismo ligero de navegación actual. La vista contendrá:

- encabezado con título, explicación y acceso de regreso al catálogo;
- estado de carga antes de montar marcadores;
- contenedor cartográfico con altura explícita y etiqueta accesible;
- resumen textual del número de destinos visibles y omitidos;
- error recuperable si no se pueden obtener destinos;
- modal de detalle compartido.

El mapa no exigirá autenticación. Favoritos, reseñas y planificación dentro del modal conservarán sus propias reglas actuales.

## 4. Acceso desde catálogo

El catálogo mostrará una acción visible como **Ver mapa** cerca del encabezado o controles, sin sustituir búsqueda, filtros u ordenamiento. La navegación será un enlace real a `/mapa`, compatible con abrir en otra pestaña y con navegación sin JavaScript.

También podrá incorporarse al encabezado si el espacio responsive lo permite, manteniendo una única etiqueta clara y sin saturar la navegación móvil.

## 5. Estados y errores

Se diferenciarán:

- cargando destinos;
- inicializando mapa;
- mapa cargado con marcadores;
- mapa sin destinos válidos;
- algunos destinos omitidos por coordenadas inválidas;
- fallo de consulta con fallback local;
- fallo de teselas o inicialización de Leaflet;
- detalle abierto y cerrado.

Un fallo cartográfico no deberá romper el encabezado, el pie, el catálogo ni el modal. Los errores visibles no expondrán detalles internos de Supabase o de red.

## 6. Accesibilidad

- La vista tendrá un título principal y descripción textual del propósito del mapa.
- Los controles Leaflet conservarán nombres accesibles y foco visible.
- Los marcadores serán alcanzables y activables por teclado según las capacidades de Leaflet.
- Cada popup tendrá estructura textual comprensible sin depender de iconos o color.
- **Ver detalles** y **Cómo llegar** incluirán el nombre del destino.
- El conteo de marcadores y los errores se anunciarán con regiones apropiadas.
- El modal conservará su captura y restitución de foco existente.
- Se proporcionará un acceso alternativo al catálogo para quien no use el mapa.

## 7. Responsive

- El contenedor tendrá ancho completo y altura adaptable con límites mínimos seguros.
- En móvil se reducirá el padding de `fitBounds` y los popups no excederán el viewport.
- La cabecera de la página apilará sus acciones en pantallas estrechas.
- Las imágenes de popup usarán dimensiones reservadas para evitar saltos.
- No habrá desplazamiento horizontal obligatorio desde 320 px.
- Los estilos globales de Leaflet se importarán una sola vez y las personalizaciones quedarán acotadas a la vista.

## 8. Rendimiento y ciclo de vida

- Los destinos se consultarán una sola vez mediante el servicio existente.
- Los marcadores se actualizarán en lote; no habrá una consulta por marcador.
- La instancia Leaflet no se recreará por cada render.
- Los recursos y listeners se limpiarán al desmontar.
- Las imágenes de popup usarán carga diferida cuando sea compatible.
- El bundle cartográfico podrá cargarse de forma diferida para no penalizar innecesariamente el catálogo.

## 9. Límites de integración

- No se cambiarán los contratos de búsqueda, filtros u ordenamiento.
- No se cambiará la selección de destino ni el ciclo de vida del modal salvo la nueva acción de ubicación.
- No se modificarán tablas o políticas de autenticación, favoritos, reseñas o itinerarios.
- No se solicitarán permisos de geolocalización.
- No se almacenará historial de navegación o rutas externas.
- No se añadirá una dependencia de mapas comerciales.

## 10. Estrategia de verificación

1. Aplicar la migración y comprobar rangos y coordenadas de todos los destinos.
2. Comparar visualmente cada marcador con la ubicación esperada.
3. Verificar centro inicial, `fitBounds`, un marcador y cero marcadores.
4. Probar contenido y acciones de cada popup.
5. Abrir y cerrar el modal desde el mapa verificando foco y estado.
6. Comprobar la URL y seguridad de **Cómo llegar**.
7. Simular error de datos, coordenadas inválidas y fallo de teselas.
8. Auditar teclado, lector de pantalla básico y responsive desde 320 px.
9. Ejecutar pruebas automatizadas, `npm run lint` y `npm run build`.
