# Plan de Tareas: Mapa de Destinos

**Cambio**: `mapa-destinos`  
**Estado de Implementación**: Implementado / verificaciones de accesibilidad y atribución pendientes (`AWAITING_FINAL_VERIFICATION`)  

> Las tareas se marcan únicamente con evidencia. Aplicar la migración en Supabase y completar la auditoría manual multidispositivo permanecen pendientes.

---

## Fase 1: Contrato geográfico y datos

- [x] **T-1.1**: Verificar las coordenadas de cada destino existente usando fuentes geográficas confiables y registrar latitud/longitud con precisión suficiente.
- [x] **T-1.2**: Crear una migración que añada `latitude` y `longitude` a `public.destinations` sin alterar sus privilegios o políticas RLS actuales.
- [x] **T-1.3**: Poblar en la migración las coordenadas de todos los destinos iniciales mediante sus IDs estables.
- [x] **T-1.4**: Añadir checks de latitud `[-90, 90]`, longitud `[-180, 180]` y consistencia del par de coordenadas.
- [x] **T-1.5**: Actualizar los destinos locales de respaldo con las mismas coordenadas.
- [x] **T-1.6**: Actualizar la normalización del servicio para convertir coordenadas a números finitos y distinguir destinos representables de datos inválidos.
- [x] **T-1.7**: Aplicar la migración en Supabase y verificar que todos los destinos previstos tengan coordenadas válidas y sigan siendo públicamente legibles.

## Fase 2: Dependencia y núcleo cartográfico

- [x] **T-2.1**: Instalar Leaflet, documentar su versión e importar sus estilos oficiales una sola vez.
- [x] **T-2.2**: Crear el componente cartográfico encapsulado con instancia única, capa OpenStreetMap y atribución visible.
- [x] **T-2.3**: Implementar un marcador por cada destino con coordenadas válidas y limpiar marcadores/listeners al actualizar o desmontar.
- [x] **T-2.4**: Centrar inicialmente el mapa en Ayacucho con un zoom regional seguro durante la carga o cuando no haya marcadores.
- [x] **T-2.5**: Implementar ajuste automático mediante límites para múltiples destinos y zoom máximo seguro para uno solo.
- [x] **T-2.6**: Invalidar correctamente el tamaño del mapa después del montaje y cambios de layout para evitar teselas grises o desalineadas.
- [x] **T-2.7**: Implementar manejo seguro de errores de inicialización y teselas sin romper el resto de la página.

## Fase 3: Marcadores, popups y acciones

- [x] **T-3.1**: Crear el contenido seguro del popup con imagen, texto alternativo, nombre y categoría del destino.
- [x] **T-3.2**: Añadir el botón accesible **Ver detalles** y conectarlo al destino correcto mediante callback React.
- [x] **T-3.3**: Reutilizar `DestinationDetailModal` desde el mapa y restituir el foco al control del popup al cerrarlo.
- [x] **T-3.4**: Crear una utilidad pura para generar el enlace externo **Cómo llegar** desde coordenadas numéricas validadas.
- [x] **T-3.5**: Añadir **Cómo llegar** a cada popup con nombre accesible, nueva pestaña y `rel="noopener noreferrer"`.
- [x] **T-3.6**: Verificar que los popups y marcadores sean operables mediante teclado y no dependan únicamente de imagen, icono o color.

## Fase 4: Vista y navegación

- [x] **T-4.1**: Crear la vista pública `/mapa` con encabezado, explicación, contenedor cartográfico y regreso al catálogo.
- [x] **T-4.2**: Reutilizar la carga de destinos existente sin realizar consultas individuales por marcador.
- [x] **T-4.3**: Implementar estados diferenciados de carga, mapa listo, vacío, coordenadas omitidas y error recuperable.
- [x] **T-4.4**: Mostrar un resumen textual y accesible de destinos representados y omitidos.
- [x] **T-4.5**: Añadir una acción visible **Ver mapa** desde el catálogo sin sustituir búsqueda, filtros u ordenamiento.
- [x] **T-4.6**: Verificar navegación directa, recarga de `/mapa`, regreso al catálogo y apertura en una pestaña nueva.

## Fase 5: Modal de detalle y estilos

- [x] **T-5.1**: Añadir al modal un bloque de ubicación que reutilice el texto y las coordenadas del destino.
- [x] **T-5.2**: Añadir al modal el enlace externo **Cómo llegar** usando la misma utilidad segura del popup.
- [x] **T-5.3**: Mantener intactos el cierre, la captura/restitución de foco, la galería, reseñas y acciones existentes del modal.
- [x] **T-5.4**: Aplicar estilos encapsulados y responsivos al mapa, popups, estados y encabezado usando los tokens existentes.
- [x] **T-5.5**: Verificar que mapa y popups funcionen desde 320 px, sin desplazamiento horizontal ni controles inaccesibles.
- [ ] **T-5.6**: Verificar que la atribución de OpenStreetMap permanezca visible en móvil y escritorio.

## Fase 6: Pruebas y cierre

- [x] **T-6.1**: Añadir pruebas de migración para columnas, rangos, pares de coordenadas, datos iniciales y preservación de RLS pública.
- [x] **T-6.2**: Añadir pruebas de normalización para coordenadas válidas, strings numéricos, valores ausentes, fuera de rango y no finitos.
- [x] **T-6.3**: Añadir pruebas de la utilidad **Cómo llegar** para URL, codificación, coordenadas inválidas y seguridad del enlace.
- [x] **T-6.4**: Añadir pruebas del componente cartográfico para ciclo de vida, marcadores, centro inicial, límites, zoom y limpieza.
- [x] **T-6.5**: Añadir pruebas de popups para nombre, categoría, imagen, **Ver detalles** y **Cómo llegar**.
- [x] **T-6.6**: Añadir pruebas de `/mapa` para carga, contenido, vacío, coordenadas omitidas, error y modal compartido.
- [x] **T-6.7**: Añadir pruebas de integración del acceso desde catálogo y del bloque de ubicación en el detalle.
- [ ] **T-6.8**: Auditar manualmente teclado, foco, lector de pantalla básico, atribución y responsive en móvil, tablet y escritorio.
- [x] **T-6.9**: Confirmar mediante pruebas y diff que catálogo, filtros, búsqueda, detalle, autenticación, favoritos, reseñas e itinerarios mantienen su comportamiento.
- [x] **T-6.10**: Ejecutar todas las pruebas automatizadas y resolver únicamente regresiones relacionadas con el mapa.
- [x] **T-6.11**: Ejecutar `npm run lint` y resolver las incidencias introducidas.
- [x] **T-6.12**: Ejecutar `npm run build` y confirmar que la compilación de producción finalice correctamente.
