# Plan de Tareas para Implementación: Catálogo de Destinos

**Módulo**: `catalogo-destinos`  
**Estado de Implementación**: Completado (`COMPLETED`)  

---

## Fase 1: Fundamentos del Sistema de Diseño (Design System & CSS Tokens)
- [x] **T-1.1**: Crear y configurar el archivo `src/styles/design-tokens.css` con variables CSS para la paleta de colores de Ayacucho (terracota, turquesa, dorado, fondos claro/oscuro), tipografías, sombras de elevación y estilos de glassmorphism.
- [x] **T-1.2**: Importar `design-tokens.css` en `src/index.css` y configurar el reinicio de estilos (CSS Reset moderno), tipografía base y estilos generales del body.
- [x] **T-1.3**: Implementar estilos utilitarios y animaciones CSS transversales (`@keyframes fadeInUp`, transiciones suaves de hover y layouts flex/grid en `src/App.css` o archivos modulares).

## Fase 2: Capa de Datos (Supabase Client & Mock Data Fallback)
- [x] **T-2.1**: Crear archivo `src/api/supabaseClient.js` configurando la inicialización condicional con las variables de entorno `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
- [x] **T-2.2**: Crear archivo `src/data/mockDestinations.js` con un catálogo inicial rico y auténtico de al menos 8 destinos turísticos de Ayacucho (Aguas Turquesas de Millpu, Pampa de Ayacucho, Complejo Arqueológico Wari, Vilcashuamán, Catedral de Huamanga, Casona Boza y Solís, Templo de Santo Domingo, Mirador de Acuchimay), incluyendo fotografías reales/de alta calidad (vía Unsplash/fidedignas), coordenadas o distancias, costos de entrada y descripciones.
- [x] **T-2.3**: Crear el servicio unificado `src/api/destinationService.js` que intente consultar a la base de datos Supabase en tiempo real y, ante cualquier error o falta de credenciales, conmute automáticamente a `mockDestinations.js`.

## Fase 3: Construcción de Componentes UI (Components)
- [x] **T-3.1**: Crear `src/components/Header.jsx`: Cabecera impactante con título, descripción inspiradora de Ayacucho y barra de navegación limpia.
- [x] **T-3.2**: Crear `src/components/HeroSection.jsx`: Sección hero visualmente impresionante con estadísticas rápidas de turismo en Ayacucho y llamada a la acción para explorar el catálogo.
- [x] **T-3.3**: Crear `src/components/SearchBar.jsx`: Barra de búsqueda con icono de lupa, animación de enfoque y limpieza rápida del input.
- [x] **T-3.4**: Crear `src/components/CategoryFilter.jsx`: Píldoras interactivas para filtrar por categoría (*Todos, Naturaleza, Arqueología, Colonial, Cultura, Gastronomía*).
- [x] **T-3.5**: Crear `src/components/SortDropdown.jsx`: Control selector para ordenar los destinos por puntuación, orden alfabético o proximidad.
- [x] **T-3.6**: Crear `src/components/DestinationCard.jsx`: Tarjeta individual con imagen, categoría en píldora con glassmorphism, puntuación ⭐, descripción breve y botón de acción.
- [x] **T-3.7**: Crear `src/components/DestinationGrid.jsx`: Contenedor responsivo en cuadrícula (CSS Grid) que gestiona el estado de carga (loading skeletons), mensaje de "No se encontraron destinos" y renderizado de tarjetas.
- [x] **T-3.8**: Crear `src/components/DestinationDetailModal.jsx`: Modal emergente con información detallada, altitud, clima, precio de entrada, cómo llegar, recomendaciones de viaje y reseñas.
- [x] **T-3.9**: Crear `src/components/Footer.jsx`: Pie de página profesional con enlaces de turismo regional, redes sociales y créditos de desarrollo.

## Fase 4: Integración en App y Gestión de Estado
- [x] **T-4.1**: Actualizar `src/App.jsx` para integrar todos los componentes creados, gestionando los estados principales:
  - `destinations` (lista completa obtenida del backend/mock)
  - `filteredDestinations` (lista procesada y filtrada)
  - `searchQuery` (texto de búsqueda activo)
  - `selectedCategory` (categoría activa en el filtro)
  - `sortBy` (criterio de ordenamiento actual)
  - `selectedDestination` (destino activo para mostrar en el modal de detalle)
- [x] **T-4.2**: Implementar la lógica combinada de filtrado en tiempo real (búsqueda de texto + filtro de categoría + ordenamiento escogido).

## Fase 5: Optimización SEO, Accesibilidad y Pulido Final
- [x] **T-5.1**: Verificar y asegurar etiquetas semánticas (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`) y jerarquía única de `<h1>` por página para optimización SEO según directrices.
- [x] **T-5.2**: Comprobar que todos los elementos interactivos cuenten con atributos `aria-label`, IDs únicos para pruebas de navegador y roles accesibles.
- [x] **T-5.3**: Validar la experiencia responsiva en dispositivos móviles y de escritorio ejecutando el servidor local con `npm run dev` y asegurando una presentación visual que cumpla con el estándar de estética premium y dinámica ("Wow factor").
