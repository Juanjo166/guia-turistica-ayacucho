# Necesidad del Proyecto: Guía Turística Ayacucho

**Documento de Identificación de Necesidad (`need.md`)**  
**Proyecto**: Guía Turística Ayacucho (`guia-turistica-ayacucho`)  
**Estado**: Formalizado / Aprobado  
**Fecha de Identificación Original**: 2026-06-15  
**Fecha de Registro Formal**: 2026-07-14  

> [!NOTE]
> Este documento formaliza y deja constancia escrita de una necesidad identificada previamente al inicio de la concepción del proyecto, garantizando la trazabilidad completa del ciclo de vida bajo la metodología **Spec-Driven Development (OpenSpec)**.

---

## 1. Contexto del Turismo en Ayacucho

La región de **Ayacucho** es uno de los núcleos históricos, culturales, religiosos y naturales más importantes del Perú. Reconocida como la *"Ciudad de las Iglesias"* por sus más de 30 templos coloniales en Huamanga, es también epicentro de una extraordinaria tradición artesanal (retablos, piedra de Huamanga, textiles) y escenario de hitos fundamentales como el Imperio Wari y la Batalla de Ayacucho en la Pampa de la Quinua. 

Asimismo, en los últimos años la región ha experimentado un creciente interés por sus atractivos naturales y paisajísticos, tales como las Aguas Turquesas de Millpu, el Cañón de Qorihuillca, el Bosque de Puyas de Raimondi en Titankayoc y el complejo arqueológico de Vilcashuamán. Esta diversidad convierte a Ayacucho en un destino de alto valor para viajeros nacionales e internacionales durante todo el año.

---

## 2. Situación Problemática

A pesar del inmenso potencial turístico y la riqueza patrimonial de Ayacucho, existe una **notable dispersión y fragmentación de la información turística digital**:

- **Información dispersa y desactualizada**: Los viajeros suelen depender de publicaciones fragmentadas en redes sociales, blogs personales no oficiales o portales estáticos con información obsoleta sobre rutas, tarifas, estacionalidad y consejos prácticos.
- **Ausencia de una experiencia de usuario moderna**: Carecen de una plataforma web centralizada, interactiva y visualmente atractiva que permita descubrir atractivos de forma ágil, filtrar por intereses específicos (naturaleza, arqueología, cultura, gastronomía) y planificar itinerarios con confianza.
- **Punto de partida del proyecto**: El repositorio inicial del proyecto se encontraba en un estado elemental de plantilla sin un núcleo funcional que permitiera dar visibilidad real a los destinos ni conectar con una fuente de datos estructurada.

---

## 3. Usuarios Afectados

1. **Turistas Nacionales e Internacionales**: Viajeros que desean descubrir qué hacer en Ayacucho, inspirarse visualmente y obtener información confiable para organizar su itinerario.
2. **Viajeros Independientes y Excursionistas**: Usuarios que requieren datos prácticos precisos (altitud, clima, costo de entrada, qué ropa o equipamiento llevar, rutas de acceso desde Huamanga).
3. **Sector Turístico y Cultural Local**: La región en general, cuyos atractivos y patrimonio cultural pierden alcance y promoción digital ante la falta de una guía turística web moderna y de alta calidad.

---

## 4. Necesidad Principal

Diseñar y construir una **Guía Turística Digital de Ayacucho moderna, visualmente impactante e interactiva**, que centralice la información de los destinos históricos, culturales y naturales de la región en una plataforma accesible, de estética premium y alto rendimiento.

---

## 5. Necesidades Específicas

1. **Descubrimiento e Inspiración Visual**:
   - Mostrar desde el primer instante una colección atractiva y representativa de los atractivos turísticos de Ayacucho utilizando fotografías de calidad y tarjetas de información claras.
2. **Exploración Rápida mediante Búsqueda y Filtrado**:
   - Permitir al usuario buscar destinos en tiempo real por palabras clave y filtrar por categorías temáticas (e.g., *Naturaleza*, *Arqueología*, *Arquitectura Colonial*, *Gastronomía*, *Cultura Viva / Artesanía*).
3. **Fichas de Detalle y Datos Prácticos para el Viajero**:
   - Proveer información contextualizada y aplicable para la planificación: ubicación, altitud, clima, costo referencial de ingreso, mejor época de visita y recomendaciones de equipaje.
4. **Experiencia de Usuario (UI/UX) Dinámica y de Alta Calidad**:
   - Ofrecer una interfaz responsiva, con paletas de color inspiradas en la identidad ayacuchana, micro-interacciones suaves y navegación fluida sin recargas innecesarias.

---

## 6. Restricciones Iniciales

- **Stack Tecnológico Core**:
   - **Frontend**: React 19 con Vite (JavaScript/JSX).
   - **Estilos**: Vanilla CSS moderno con sistema de diseño basado en variables y tokens CSS (sin frameworks utilitarios pesados que limiten la estética personalizada).
   - **Backend / Base de Datos**: Supabase (`@supabase/supabase-js`) para almacenamiento estructurado en tiempo real y gestión de contenidos.
- **Alcance Funcional Inicial**:
   - En la primera iteración no se incluirán transacciones comerciales de pago en línea ni sistemas de reserva de tours.
   - No se dependerá de APIs cartográficas comerciales de pago (e.g., Google Maps API de pago); se privilegiará el uso de enlaces directos, mapas embebidos libres o guías de orientación claras.

---

## 7. Resultado Esperado

Un producto web en producción (`guia-turistica-ayacucho`) que actúe como escaparate digital de excelencia para la región, respaldado por una base de datos estructurada en Supabase y presentado a través de una interfaz moderna y coherente que responda inmediatamente a las consultas e intereses de exploración de cada usuario.

---

## 8. Criterios Iniciales de Éxito

1. **Centralización de Datos**: Existencia de un catálogo estructurado con información detallada, veraz y formateada de los principales atractivos de Ayacucho.
2. **Inmediatez en la Navegación**: Búsqueda por texto y filtrado por categoría que respondan en tiempo real de forma instantánea en la interfaz.
3. **Calidad Estética y Responsividad**: Interfaz que cumpla con altos estándares de diseño moderno (vibrante, accesible, funcional tanto en dispositivos móviles como en pantallas de escritorio).
4. **Trazabilidad y Escalabilidad**: Arquitectura modular orientada a componentes limpia y documentada que permita la futura adición de nuevas funcionalidades (mapas interactivos avanzados, itinerarios personalizados o reseñas de usuarios).

---

## 9. Decisión de Inicio del Proyecto

Con base en la identificación de esta necesidad insatisfecha para el turismo regional en Ayacucho y considerando la viabilidad técnica del stack seleccionado, se formaliza la decisión de dar inicio al desarrollo del proyecto **Guía Turística Ayacucho** bajo la metodología **Spec-Driven Development (OpenSpec)**.

---

## 10. Relación con el Cambio `catalogo-destinos`

El cambio propuesto e implementado bajo el identificador **`catalogo-destinos`** representa la **respuesta técnica y funcional directa** a esta necesidad principal. En específico:

- **Materializa el núcleo del producto**: Define e implementa la propuesta ([proposal.md](file:///d:/Documents/Coding/guia-turistica-ayacucho/openspec/changes/catalogo-destinos/proposal.md)), arquitectura de diseño ([design.md](file:///d:/Documents/Coding/guia-turistica-ayacucho/openspec/changes/catalogo-destinos/design.md)) y especificación detallada ([catalogo-destinos.md](file:///d:/Documents/Coding/guia-turistica-ayacucho/openspec/changes/catalogo-destinos/specs/catalogo-destinos.md)) para el catálogo interactivo.
- **Resuelve las necesidades específicas**:
  - Introduce el esquema de datos en Supabase y el conjunto de datos iniciales (*Seed Data*) para cubrir la necesidad de centralización de información confiable.
  - Crea los componentes `DestinationGrid`, `DestinationCard`, `SearchBar` y `CategoryFilter` para satisfacer la necesidad de búsqueda y filtrado interactivo.
  - Implementa el componente `DestinationDetailModal` para brindar las fichas de detalle y consejos prácticos requeridos por los viajeros.
