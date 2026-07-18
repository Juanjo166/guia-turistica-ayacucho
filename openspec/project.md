# Guía Turística Ayacucho - OpenSpec Project Summary

## Project Overview
**Guía Turística Ayacucho** es una aplicación web interactiva y visualmente impactante diseñada para descubrir, explorar y planificar visitas a los destinos turísticos, históricos y culturales de la región de Ayacucho, Perú.

## Tech Stack
- **Frontend Framework**: React 19 con Vite (JavaScript/JSX).
- **Estilos**: Vanilla CSS moderno con variables de diseño (CSS Tokens), glassmorphism, paletas de color armoniosas (inspiradas en el arte popular ayacuchano, retablos, y paisajes andinos), modo oscuro/claro y micro-animaciones dinámicas.
- **Backend / Base de Datos**: Supabase (`@supabase/supabase-js`) para almacenamiento de datos en tiempo real, autenticación y gestión de contenido multimedia (imágenes de destinos, reseñas y calificaciones).
- **Herramientas de Calidad de Código**: Oxlint para linting y control de calidad.

## Arquitectura del Proyecto
```
guia-turistica-ayacucho/
├── openspec/                 # Especificaciones de Spec-Driven Development (OpenSpec)
│   ├── project.md            # Definición general del proyecto
│   └── changes/              # Propuestas y cambios activos
├── src/
│   ├── api/                  # Clientes y servicios de Supabase
│   ├── components/           # Componentes UI reutilizables (Tarjetas, Filtros, Modales, etc.)
│   ├── pages/                # Vistas principales (Catálogo, Detalle, Mapa, etc.)
│   ├── styles/               # Sistema de diseño, tokens CSS y utilidades
│   ├── assets/               # Recursos multimedia estáticos
│   └── App.jsx               # Contenedor principal y enrutamiento
└── package.json
```

## Estándares de Diseño y Experiencia de Usuario (UI/UX)
1. **Estética Premium y Vibrante**: Paletas de colores curadas que reflejan la riqueza cultural de Ayacucho (terracotas profundos, azules celestes, dorados andinos y blancos limpios).
2. **Interactividad Dinámica**: Uso de micro-animaciones en transiciones, efectos hover, filtrado instantáneo y búsqueda animada.
3. **Optimización SEO y Semántica**: Estructura semántica HTML5 clara, con etiquetas `<header>`, `<main>`, `<section>`, `<article>`, y títulos jerárquicos.
