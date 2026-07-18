# Plan de Tareas: Ajustes Visuales de Imágenes

**Cambio**: `ajustes-visuales-imagenes`  
**Estado de Implementación**: Completado (`COMPLETED`)  

> Las tareas deben ejecutarse en orden y marcarse únicamente después de verificar el resultado. Este cambio no autoriza modificaciones en la funcionalidad ni en los archivos de pruebas.

---

## Fase 1: Inventario y selección

- [x] **T-1.1**: Inventariar todas las imágenes utilizadas por el hero, tarjetas y modal, registrando URL actual, destino, superficie y repeticiones detectadas.
- [x] **T-1.2**: Seleccionar para cada destino una portada única y fotografías de galería que correspondan inequívocamente al atractivo mostrado.
- [x] **T-1.3**: Verificar permiso de uso, autoría y fuente de cada imagen, documentándolos en `public/images/ATTRIBUTION.md` antes de incorporar el archivo.
- [x] **T-1.4**: Definir el encuadre y texto alternativo descriptivo de cada recurso seleccionado.

## Fase 2: Biblioteca local y optimización

- [x] **T-2.1**: Crear la estructura `public/images/destinations`, `public/images/ui` y `public/images/fallback` con nombres normalizados por slug.
- [x] **T-2.2**: Procesar las portadas de destino a proporción 3:2, resolución recomendada de 1200 × 800 px, WebP y peso objetivo máximo de 180 KB.
- [x] **T-2.3**: Procesar la imagen del hero a proporción 16:9, resolución recomendada de 1920 × 1080 px, WebP y peso objetivo máximo de 350 KB.
- [x] **T-2.4**: Procesar las imágenes del modal/galería con sus dimensiones y presupuestos definidos, evitando reutilizar una misma fotografía para destinos distintos.
- [x] **T-2.5**: Crear y verificar `/images/fallback/destination-fallback.webp`, asegurando que no dependa de recursos externos.
- [x] **T-2.6**: Ejecutar una comprobación de dimensiones, formato y peso sobre todos los recursos optimizados y corregir incumplimientos.

## Fase 3: Integración presentacional

- [x] **T-3.1**: Actualizar los datos mock para utilizar rutas locales y metadatos alternativos descriptivos, conservando compatibilidad con los campos remotos existentes.
- [x] **T-3.2**: Crear un componente presentacional reutilizable `SafeImage` con fallback de una sola aplicación, `decoding`, prioridad y carga diferida configurables.
- [x] **T-3.3**: Integrar `SafeImage` en `DestinationCard` sin modificar selección, filtrado, ordenamiento ni apertura del detalle.
- [x] **T-3.4**: Integrar imágenes locales, fallback y textos alternativos en el hero y el banner/galería de `DestinationDetailModal` sin cambiar el comportamiento del modal.
- [x] **T-3.5**: Sustituir fondos externos de las superficies incluidas por recursos locales y respaldos cromáticos.

## Fase 4: Uniformidad visual y accesibilidad

- [x] **T-4.1**: Establecer proporciones estables, dimensiones reservadas, `overflow: hidden` y `object-fit: cover` para tarjetas, hero y modal.
- [x] **T-4.2**: Ajustar `object-position` únicamente para imágenes cuyo sujeto se recorte incorrectamente, documentando las excepciones.
- [x] **T-4.3**: Revisar que todas las imágenes informativas tengan textos alternativos específicos y que las decorativas no generen ruido para lectores de pantalla.
- [x] **T-4.4**: Confirmar que las imágenes fuera del primer viewport sean lazy y que el hero tenga prioridad de carga adecuada.
- [x] **T-4.5**: Verificar que una imagen rota muestre el fallback sin bucles, cambios de proporción ni iconos rotos.

## Fase 5: Revisión previa a pruebas formales

- [x] **T-5.1**: Revisar visualmente hero, catálogo y modal en móvil (desde 320 px), tablet y escritorio, corrigiendo únicamente problemas de imagen o recorte.
- [x] **T-5.2**: Comprobar que no queden URLs externas ni portadas duplicadas dentro de las superficies incluidas.
- [x] **T-5.3**: Confirmar mediante diff que no se modificaron funcionalidades, contratos ajenos al contenido visual ni archivos dentro de `tests`.
- [x] **T-5.4**: Ejecutar `npm run lint` y resolver solo incidencias introducidas por este cambio.
- [x] **T-5.5**: Ejecutar `npm run build` y confirmar que los assets locales se sirvan correctamente en la compilación.
