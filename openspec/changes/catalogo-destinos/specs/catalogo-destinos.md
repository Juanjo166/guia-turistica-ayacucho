# Especificación Técnica: Catálogo de Destinos Turísticos

**Módulo**: `catalogo-destinos`  
**Versión**: 1.0.0  
**Fecha**: 2026-07-01  

---

## 1. Requerimientos Funcionales (Functional Requirements)

### RF-01: Gestión de Datos de Destinos (Supabase & Mock Fallback)
- El sistema debe conectarse a Supabase usando las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
- Si las credenciales de Supabase no están configuradas en `.env` (o durante el desarrollo inicial), el cliente de datos debe implementar un mecanismo de **Fallback Inteligente (Mock Data)** para que la interfaz sea funcional y muestre los datos de prueba de manera transparente sin generar errores que bloqueen la aplicación.

### RF-02: Visualización del Catálogo
- El sistema debe presentar una cuadrícula de tarjetas de destino (`DestinationCard`) con la siguiente información resumida:
  - Imagen de portada de alta calidad.
  - Etiqueta de categoría principal (ej. *Naturaleza*, *Arqueología*).
  - Nombre oficial del destino.
  - Ubicación corta (ej. *Vilcashuamán, 80 km de Huamanga*).
  - Puntuación media (ej. ⭐ 4.8) y número de valoraciones.
  - Descripción corta de 2-3 líneas.
  - Botón de acción rápido ("Ver detalles").

### RF-03: Búsqueda y Filtrado
- **Búsqueda Instantánea**: La búsqueda en el campo de texto debe filtrar los destinos en tiempo real (coincidencia insensible a mayúsculas/minúsculas y acentos en campos de `name`, `description` y `location`).
- **Filtrado por Categorías**: Debe existir un selector de pestañas o píldoras (`CategoryFilter`) con las categorías:
  - `Todos` (por defecto)
  - `Naturaleza & Aventura`
  - `Arqueología & Historia`
  - `Arquitectura Colonial & Iglesias`
  - `Cultura & Artesanía`
  - `Gastronomía & Tradición`
- **Ordenamiento**: Selector desplegable con opciones:
  - *Más populares* (por puntuación media)
  - *Nombre (A - Z)*
  - *Cercanía a Huamanga*

### RF-04: Detalle del Destino (Modal / Vista Completa)
- Al hacer clic en una tarjeta, se debe mostrar un modal expandido o vista de detalle (`DestinationDetailModal`) que contenga:
  - Galería de imágenes y banner hero con efecto paralaje o degradado oscuro para legibilidad del título.
  - Ficha técnica de viaje:
    - 📍 **Altitud**: (ej. *3,500 m.s.n.m.*)
    - 🌡️ **Clima**: (ej. *Frío / Seco, 12°C - 18°C*)
    - 🎟️ **Ingreso**: (ej. *Gratuito* o *S/ 10.00*)
    - 🚗 **Tiempo desde Huamanga**: (ej. *3 horas en auto*)
  - Descripción cultural/histórica detallada.
  - Sección "Qué llevar" (ej. bloqueador, zapatillas de trekking, agua).
  - Sección de Reseñas y Comentarios recientes de viajeros.

---

## 2. Modelado de Datos (Supabase Schema)

### Tabla `categories`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` / `string` | Identificador único de categoría |
| `name` | `string` | Nombre de la categoría (ej. "Naturaleza & Aventura") |
| `slug` | `string` | Identificador corto para URL/filtro (ej. `naturaleza`) |
| `icon` | `string` | Icono o emoji representativo (ej. "🌿", "🏛️") |

### Tabla `destinations`
| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `uuid` / `string` | Identificador único del destino |
| `name` | `string` | Nombre del atractivo turístico |
| `slug` | `string` | URL slug amigable |
| `category_id` | `string` | Referencia a la categoría |
| `short_description` | `string` | Resumen breve para la tarjeta |
| `full_description` | `text` | Descripción detallada y contexto histórico/natural |
| `image_url` | `string` | URL de la imagen principal |
| `gallery_urls` | `string[]` | Array de URLs de imágenes secundarias |
| `location` | `string` | Ubicación geográfica referencial |
| `distance_km` | `number` | Distancia en kilómetros desde la plaza de armas de Huamanga |
| `altitude_m` | `number` | Altitud en metros sobre el nivel del mar |
| `entry_fee` | `string` | Costo estimado de entrada |
| `recommended_season` | `string` | Época recomendada de visita (ej. "Abril a Noviembre") |
| `rating` | `number` | Puntuación promedio sobre 5.0 |
| `reviews_count` | `number` | Número total de valoraciones |
| `is_featured` | `boolean` | Flag para destacar en sección "Imprescindibles" |

---

## 3. Escenarios y Criterios de Aceptación (Scenarios)

### Escenario 1: Carga Inicial de la Vista de Catálogo
- **DADO** que un usuario ingresa a la aplicación web,
- **CUANDO** la página se carga,
- **ENTONCES** se debe consultar el servicio de destinos y renderizar al menos 8 tarjetas de atractivos turísticos ayacuchanos en una cuadrícula estilizada y animada.

### Escenario 2: Filtrado por Categoría "Arqueología & Historia"
- **DADO** que el catálogo muestra todos los destinos,
- **CUANDO** el usuario hace clic en la píldora de filtro "🏛️ Arqueología & Historia",
- **ENTONCES** la cuadrícula debe actualizarse con una suave transición visual para mostrar únicamente los destinos como *Vilcashuamán*, *Complejo Arqueológico Wari* y *Pampa de Ayacucho*.

### Escenario 3: Búsqueda de un Destino Específico
- **DADO** que el usuario busca en la caja de texto,
- **CUANDO** escribe la palabra "Turquesas",
- **ENTONCES** el catálogo debe mostrar instantáneamente la tarjeta de las *Aguas Turquesas de Millpu* y ocultar el resto de tarjetas que no coincidan.

### Escenario 4: Apertura de Detalle y Cierre del Modal
- **DADO** que el usuario ve la tarjeta de *Catedral de Ayacucho*,
- **CUANDO** hace clic en el botón "Ver detalles",
- **ENTONCES** se abrirá una ventana superpuesta (modal) con la información de altitud, costo de ingreso, historia y consejos.
- **Y CUANDO** hace clic en el botón de cerrar (X) o fuera del modal, el modal debe cerrarse limpiamente devolviendo el foco al catálogo.
