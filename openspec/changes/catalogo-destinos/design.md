# Documentación de Diseño Arquitectónico y Visual: Catálogo de Destinos

**Módulo**: `catalogo-destinos`  
**Autor**: Asistente OpenSpec  

---

## 1. Arquitectura de Componentes (Frontend Architecture)

Para garantizar un código limpio, modular y mantenible, la interfaz de la Guía Turística de Ayacucho se organizará según la siguiente jerarquía de componentes React:

```mermaid
graph TD
    App[App.jsx / Contenedor Principal] --> Header[Header & Hero Section]
    App --> MainContent[Main Content Layout]
    App --> Footer[Footer & Créditos]
    
    MainContent --> ControlsSection[Barra de Controles]
    ControlsSection --> SearchBar[SearchBar / Búsqueda Instantánea]
    ControlsSection --> CategoryFilter[CategoryFilter / Píldoras de Categoría]
    ControlsSection --> SortDropdown[SortDropdown / Selector de Ordenamiento]
    
    MainContent --> CatalogGrid[DestinationGrid / Cuadrícula de Destinos]
    CatalogGrid --> DestinationCard1[DestinationCard 1]
    CatalogGrid --> DestinationCard2[DestinationCard 2]
    CatalogGrid --> DestinationCardN[DestinationCard N]
    
    App --> DetailModal[DestinationDetailModal / Vista de Detalle]
```

### Descripción de Componentes Clave:
1. **`Header.jsx` / `HeroSection.jsx`**: Presenta un título de bienvenida impactante ("Descubre el Alma de Ayacucho: La Ciudad de las Iglesias y la Riqueza Andina") con un fondo animado o degradado vibrante, estadísticas rápidas de la región (ej. *+30 Iglesias Históricas*, *+3,000 años de Historia Wari*, *Maravillas Naturales*) y una llamada a la acción hacia el catálogo.
2. **`DestinationGrid.jsx` & `DestinationCard.jsx`**: Encargados de renderizar la colección de destinos. Cada tarjeta utiliza CSS Grid/Flexbox y micro-interacciones (efecto zoom en la imagen al hacer hover, sombra de elevación sutil y etiqueta flotante de categoría con glassmorphism).
3. **`CategoryFilter.jsx` & `SearchBar.jsx`**: Proporcionan una respuesta inmediata al usuario. El filtrado se realiza de forma sincrónica en la memoria del cliente (o en consulta a Supabase según la paginación), ofreciendo animaciones suaves al reposicionar los elementos del grid.
4. **`DestinationDetailModal.jsx`**: Un modal con fondo semitransparente difuminado (`backdrop-filter: blur(8px)`) que muestra los datos enriquecidos, mapas y recomendaciones de viaje.

---

## 2. Sistema de Diseño Visual (Design System & Vanilla CSS Tokens)

En cumplimiento de las directrices de estética premium y diseños dinámicos sin uso innecesario de frameworks CSS como Tailwind (a menos que se especifique), desarrollaremos un archivo central `src/styles/design-tokens.css` (importado en `index.css`) con variables personalizadas:

### Paleta de Colores Curada (Ayacucho Palette)
- **Primary / Terracotta Andino**: `#C84B31` (Inspirado en la alfarería de Quinua y los techos coloniales).
- **Secondary / Azul Turquesa**: `#1982C4` (Inspirado en las Aguas Turquesas de Millpu).
- **Accent / Dorado Retablo**: `#FPA900` -> `#E0A96D` (Detalles dorados y arte popular ayacuchano).
- **Background Light**: `#FDFBF7` (Tono blanco marfil suave, similar a la Piedra de Huamanga, para evitar el blanco puro estridente).
- **Background Dark / Night Mode**: `#12151C` (Azul oscuro profundo para modo nocturno y alto contraste).
- **Glassmorphism**: 
  - `background: rgba(255, 255, 255, 0.7);`
  - `backdrop-filter: blur(12px);`
  - `border: 1px solid rgba(255, 255, 255, 0.3);`

### Tipografía Moderna
- **Títulos (`<h1>`, `<h2>`, `<h3>`)**: *Outfit* o *Inter* de Google Fonts (peso 700 u 800) para un aspecto audaz, moderno y limpio.
- **Cuerpo y Texto**: *Inter* o *Roboto* para una máxima legibilidad en todas las densidades de pantalla.

### Micro-Animaciones y Dinamismo
- **Tarjetas en Hover**: Transformación `translateY(-6px) scale(1.01)` con transición `cubic-bezier(0.34, 1.56, 0.64, 1)` (efecto resorte elegante).
- **Aparición de Elementos (Staggered Fade-In)**: Animación CSS `@keyframes fadeInUp` aplicada en cascada a los destinos que se cargan o filtran.

---

## 3. Integración con Base de Datos y Estrategia de Fallback (Supabase + Mock API)

Para cumplir con la mayor resiliencia en desarrollo, crearemos un servicio `src/api/destinationService.js`:

```javascript
// Flujo de decisión en destinationService.js:
export async function fetchDestinations() {
  if (supabaseClientIsConfigured) {
    try {
      const { data, error } = await supabase.from('destinations').select('*');
      if (!error && data && data.length > 0) return data;
    } catch (err) {
      console.warn("Fallo al conectar con Supabase. Usando Mock Data de respaldo.", err);
    }
  }
  // Fallback: Retorna un conjunto curado de datos locales (mockDestinations)
  return getMockDestinations();
}
```

Esta estrategia asegura que la aplicación pueda ejecutarse localmente de inmediato sin requerir configuración previa en la consola de Supabase, mientras se deja listo todo el cableado de producción para la base de datos real.

---

## 4. Responsividad (Mobile-First & Adaptive Layouts)
- **Móvil (< 640px)**: 1 columna en la cuadrícula de destinos, menú de filtros con scroll horizontal (`overflow-x: auto`), modales en pantalla completa (`100vw`, `100vh`).
- **Tablet (640px - 1024px)**: 2 columnas en el grid.
- **Escritorio (> 1024px)**: 3 o 4 columnas con márgenes laterales amplios (`max-width: 1280px; margin: 0 auto`).
