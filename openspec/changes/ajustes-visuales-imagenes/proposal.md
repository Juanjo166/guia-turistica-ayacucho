# Propuesta de Cambio: Ajustes Visuales de Imágenes

**Identificador**: `ajustes-visuales-imagenes`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-14  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Corregir y uniformizar la presentación de imágenes de la Guía Turística Ayacucho antes de iniciar la fase formal de pruebas. El cambio reemplazará fotografías externas incorrectas, repetidas o poco representativas por recursos locales verificados, optimizados y organizados de forma predecible.

También incorporará un respaldo visual cuando una imagen no pueda cargarse, proporciones consistentes, recortes controlados y textos alternativos específicos para el contexto mostrado.

## 2. Situación actual

La aplicación utiliza actualmente URLs externas de Unsplash tanto en el catálogo como en la sección principal y el modal. La revisión inicial detecta:

- portadas compartidas por destinos distintos;
- fotografías genéricas que no permiten identificar con seguridad el atractivo mostrado;
- dependencia de red y de la disponibilidad de un proveedor externo;
- tamaños y encuadres no administrados desde el repositorio;
- ausencia de una imagen local de respaldo;
- textos alternativos generados de forma genérica;
- fondos principales externos que no pueden optimizarse junto con el build.

Estos problemas reducen la coherencia visual y pueden producir resultados inestables durante las pruebas posteriores.

## 3. Objetivo

Disponer de una colección local, correcta y optimizada de imágenes para los destinos, el hero principal y el modal de detalle, con comportamiento visual consistente en móvil, tablet y escritorio, sin cambiar ninguna funcionalidad de negocio.

## 4. Alcance

### Incluido

1. Inventario y revisión visual de las imágenes actuales.
2. Sustitución de imágenes incorrectas o repetidas por fotografías representativas de cada destino.
3. Almacenamiento de recursos en `public/images`, organizados por ámbito y destino.
4. Creación de una imagen local de respaldo coherente con la identidad ayacuchana.
5. Normalización de proporciones, dimensiones y formatos.
6. Aplicación consistente de `object-fit: cover` y posiciones de recorte cuando sean necesarias.
7. Textos alternativos descriptivos para portadas, hero y galería.
8. Optimización de peso mediante WebP y, cuando resulte viable, AVIF.
9. Carga diferida para imágenes fuera del primer viewport y prioridad adecuada para la imagen principal.
10. Revisión manual responsive del catálogo, hero y modal.
11. Registro de procedencia y permiso de uso de cada fotografía incorporada.

### Fuera de alcance

- Cambios en autenticación, búsqueda, filtros, ordenamiento o navegación.
- Incorporación de nuevos destinos o modificación de su información turística.
- Cambios en el esquema de Supabase.
- Subida de imágenes por usuarios o integración con Supabase Storage.
- Rediseño general de la aplicación.
- Modificación, ampliación o ejecución de la fase formal de pruebas funcionales.
- Cambios en archivos de pruebas automatizadas existentes.

## 5. Historias de usuario

- **US-IMG-01 — Correspondencia visual**: Como visitante, quiero que cada fotografía corresponda al destino indicado para confiar en la información presentada.
- **US-IMG-02 — Consistencia**: Como usuario, quiero tarjetas y galerías con proporciones uniformes para recorrer el catálogo sin saltos de diseño.
- **US-IMG-03 — Resiliencia**: Como usuario con conectividad limitada, quiero ver un respaldo visual si una imagen no carga para que la interfaz permanezca comprensible.
- **US-IMG-04 — Rendimiento**: Como visitante móvil, quiero que las imágenes tengan un peso razonable para acceder al catálogo con rapidez.
- **US-IMG-05 — Accesibilidad**: Como usuario de lector de pantalla, quiero descripciones útiles de las fotografías que aportan contenido.

## 6. Impacto esperado

### Contenido y assets

- Nueva estructura `public/images/destinations`, `public/images/ui` y `public/images/fallback`.
- Portadas y galerías diferenciadas por destino.
- Recursos de hero y fallback locales.
- Registro documental de fuente, autoría y licencia.

### Frontend

- Rutas locales en los datos mock y recursos visuales principales.
- Manejo compartido de errores de carga de imágenes.
- Atributos `alt`, dimensiones, prioridad y carga diferida revisados.
- Ajustes CSS limitados a proporción, recorte y responsividad de medios.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Fotografía atribuida al destino incorrecto | Verificación visual y documental antes de incorporarla. |
| Assets demasiado pesados | Presupuestos máximos por tipo y compresión automatizada o reproducible. |
| Recorte que elimina el sujeto principal | Posición de objeto configurable por recurso y revisión en tres breakpoints. |
| Pérdida de nitidez en pantallas grandes | Dimensión fuente mínima y variantes responsivas cuando aporten valor. |
| Fallback recursivo por recurso inexistente | Respaldo local verificado y protección para ejecutar el reemplazo una sola vez. |
| Problemas de licencia | Inventario de procedencia y uso exclusivo de recursos con permiso compatible. |

## 8. Criterios de éxito

1. Cada destino tiene una portada local única y representativa.
2. No quedan URLs externas para las imágenes del catálogo, hero o galería mock.
3. Una URL rota muestra el fallback local sin bucles ni iconos rotos.
4. Las tarjetas mantienen una proporción estable sin layout shift apreciable.
5. Hero, catálogo y modal conservan su diseño en móvil, tablet y escritorio.
6. Todas las imágenes informativas tienen texto alternativo específico.
7. Los assets cumplen los presupuestos de dimensiones y peso definidos.
8. No se modifica comportamiento funcional ni ningún archivo de pruebas.

