# Propuesta de Cambio: Catálogo de Destinos Turísticos (catalogo-destinos)

**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-01  
**Autor**: Asistente OpenSpec (Antigravity)  

---

## 1. Resumen (Summary)
Implementar un **Catálogo Interactivo de Destinos Turísticos de Ayacucho** como núcleo fundamental de la aplicación web `guia-turistica-ayacucho`. Este catálogo permitirá a los usuarios explorar atractivos turísticos, históricos y naturales (como la Pampa de Ayacucho, Vilcashuamán, Aguas Turquesas de Millpu, Complejo Arqueológico Wari, Casonas Coloniales y las Iglesias de Huamanga) mediante una interfaz premium, con filtrado multicategoría, búsqueda en tiempo real, vistas de detalle y conexión a backend con Supabase.

## 2. Motivación (Motivation)
Actualmente, el proyecto se encuentra en un estado inicial de plantilla React + Vite sin contenido funcional. Ayacucho es un destino con una inmensa riqueza cultural, histórica y natural, pero los viajeros carecen de una plataforma web moderna, visualmente atractiva y centralizada para descubrir puntos de interés, conocer detalles prácticos (ubicación, clima, costo de entrada, época de visita recomendada) y planificar su itinerario.

Al construir este catálogo con una estética de alta calidad y una experiencia de usuario (UI/UX) dinámica y responsiva, se potenciará el atractivo turístico regional y se proporcionará una herramienta ágil y útil tanto para turistas nacionales como internacionales.

## 3. Alcance de la Propuesta (Scope)

### Características Incluidas (In-Scope)
1. **Modelado de Datos y Cliente Supabase**:
   - Configuración del cliente `@supabase/supabase-js`.
   - Definición del esquema de la tabla de destinos (`destinations`), categorías (`categories`) y reseñas/calificaciones (`reviews`).
   - Suministro de datos iniciales (Seed Data) con al menos 8 atractivos turísticos representativos de Ayacucho con descripciones ricas, fotografías y metadatos prácticos.

2. **Interfaz Principal del Catálogo (Grid & Cards)**:
   - Diseño de tarjetas de destinos premium con efectos de hover (elevación, zoom sutil de imagen, indicadores de categoría y valoración media).
   - Sistema de visualización en cuadrícula responsiva (`Grid`) y opción de cambio a vista de lista (`List`).

3. **Sistema de Búsqueda y Filtrado en Tiempo Real**:
   - Barra de búsqueda por nombre, ubicación o palabras clave.
   - Píldoras de filtrado por categoría (e.g., *Naturaleza*, *Arqueología*, *Arquitectura Colonial*, *Gastronomía*, *Cultura Viva / Artesanía*).
   - Ordenamiento interactivo (Por popularidad, valoración, distancia o nombre alfabético).

4. **Vista de Detalle de Destino (Modal / Página de Detalle)**:
   - Vista expandida con galería de imágenes, descripción histórica/cultural completa, consejos de viaje (altitud, clima, qué llevar), mapa o indicaciones de cómo llegar desde Huamanga, y sección de comentarios/reseñas.

5. **Diseño Visual Excepcional (Vanilla CSS Design System)**:
   - Implementación de un sistema de variables CSS con colores alusivos al arte ayacuchano (retablos, piedra blanca de Huamanga, textiles artesanales).
   - Efectos de glassmorphism en cabeceras y tarjetas de filtro.

### Fuera de Alcance (Out of Scope para esta iteración)
- Reserva y pago de tours en línea.
- Integración con APIs de mapas interactivos de terceros de pago (Google Maps API comercial); se utilizarán enlaces externos o esquemas de mapas estáticos/embed de OpenStreetMap libres.
- Sistema social multiusuario con creación de perfiles avanzados (se abordará en una propuesta posterior de usuario/comunidad).

## 4. Historias de Usuario (User Stories)
- **US-01 (Exploración)**: Como turista, quiero ver una lista atractiva de los mejores destinos de Ayacucho nada más entrar a la web para inspirarme sobre qué lugares visitar.
- **US-02 (Filtrado)**: Como viajero interesado en la naturaleza, quiero filtrar los destinos por la categoría "Naturaleza" para encontrar rápidamente lugares como Millpu o el Cañón de Qorihuillca.
- **US-03 (Búsqueda)**: Como usuario, quiero buscar la palabra "Wari" en la barra de búsqueda para ver al instante toda la información disponible sobre ese complejo arqueológico.
- **US-04 (Detalle y Consejos)**: Como visitante que planea su excursión, quiero abrir los detalles de un destino para saber la altitud, el costo aproximado de entrada y qué ropa se recomienda llevar.
