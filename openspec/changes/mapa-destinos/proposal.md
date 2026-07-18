# Propuesta de Cambio: Mapa de Destinos

**Identificador**: `mapa-destinos`  
**Estado**: Propuesto (`PROPOSED`)  
**Fecha**: 2026-07-15  
**Proyecto**: Guía Turística Ayacucho

---

## 1. Resumen

Incorporar una vista cartográfica pública en `/mapa` para explorar los destinos turísticos de Ayacucho según su ubicación. El mapa utilizará Leaflet con teselas de OpenStreetMap, mostrará un marcador por cada destino con coordenadas válidas y permitirá abrir su detalle o consultar indicaciones externas.

La funcionalidad reutilizará el catálogo y el modal de detalle existentes. No introducirá una API cartográfica comercial ni modificará las funciones actuales de búsqueda, filtros, favoritos, reseñas, itinerarios o autenticación.

## 2. Motivación

El catálogo explica qué ofrece cada destino, pero una lista de tarjetas no permite comprender fácilmente la distribución geográfica, las distancias relativas ni qué atractivos pueden combinarse por cercanía. Una vista cartográfica convierte la información de ubicación en una herramienta visual útil para descubrir y planificar visitas.

La nueva capacidad permitirá:

- reconocer dónde se encuentra cada destino;
- comparar visualmente destinos urbanos y regionales;
- consultar una ficha breve sin abandonar el mapa;
- abrir el detalle completo desde un marcador;
- iniciar una ruta externa hacia el destino sin depender de APIs comerciales de pago.

## 3. Objetivo

Proporcionar una vista pública, accesible y responsiva de todos los destinos georreferenciados mediante OpenStreetMap y Leaflet, integrada con el catálogo y el modal existentes, con atribución correcta y comportamiento seguro ante datos incompletos o fallos de carga.

## 4. Alcance

### Incluido

1. Ruta pública `/mapa`.
2. Mapa Leaflet con teselas de OpenStreetMap y atribución visible.
3. Centro inicial en Ayacucho mientras se cargan los datos.
4. Un marcador por cada destino con latitud y longitud válidas.
5. Ajuste automático de límites y zoom para mostrar todos los marcadores.
6. Popup por marcador con nombre, categoría, imagen y botón **Ver detalles**.
7. Botón **Cómo llegar** mediante enlace externo basado en coordenadas.
8. Acceso visible al mapa desde el catálogo.
9. Apertura del modal de detalle reutilizado sin perder el estado del mapa.
10. Ubicación cartográfica y acción **Cómo llegar** en el modal de detalle.
11. Coordenadas persistidas en `public.destinations` y disponibles en datos locales de respaldo.
12. Estados de carga, mapa vacío, destinos sin coordenadas y error recuperable.
13. Diseño responsivo y controles operables desde teclado.
14. Pruebas automatizadas y revisión de regresión de funcionalidades actuales.

### Fuera de alcance

- Geolocalización en tiempo real del visitante.
- Seguimiento de ubicación o almacenamiento de coordenadas del usuario.
- Navegación paso a paso dentro de la aplicación.
- Cálculo propio de rutas, tiempos, tráfico o transporte público.
- Clustering avanzado de marcadores en esta primera iteración.
- Edición administrativa de coordenadas desde la interfaz.
- Mapas sin conexión o descarga de regiones.
- Capas de relieve, clima, tráfico o imágenes satelitales.
- Uso de Google Maps, Mapbox u otras APIs comerciales con clave.
- Cambios en búsqueda, filtros, favoritos, reseñas, itinerarios o autenticación.

## 5. Historias de usuario

- **US-MAP-01 — Explorar**: Como visitante, quiero ver todos los destinos en un mapa para comprender su distribución geográfica.
- **US-MAP-02 — Identificar**: Como visitante, quiero seleccionar un marcador y reconocer el destino mediante su nombre, categoría e imagen.
- **US-MAP-03 — Consultar detalle**: Como visitante, quiero abrir el detalle completo desde el mapa sin perder el contexto.
- **US-MAP-04 — Cómo llegar**: Como viajero, quiero abrir indicaciones externas hacia un destino.
- **US-MAP-05 — Acceder desde catálogo**: Como usuario del catálogo, quiero encontrar fácilmente la vista de mapa.
- **US-MAP-06 — Consultar ubicación**: Como usuario del detalle, quiero ver la ubicación y acceder a indicaciones desde la misma ficha.

## 6. Impacto esperado

### Datos

- Nuevas columnas `latitude` y `longitude` en `public.destinations`.
- Coordenadas verificadas para los destinos existentes.
- Coordenadas equivalentes en el catálogo local de respaldo.
- Validaciones de rangos geográficos en base de datos.

### Frontend

- Dependencia Leaflet y carga de sus estilos oficiales.
- Vista `MapPage` o equivalente en `/mapa`.
- Componente cartográfico aislado del resto de la UI.
- Marcadores y popups generados a partir del contrato normalizado de destinos.
- Enlace al mapa desde el catálogo y la navegación pertinente.
- Acción de ubicación incorporada al modal existente.

## 7. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Coordenadas incorrectas | Validar fuentes, rangos y correspondencia visual antes de cerrar la tarea de datos. |
| Leaflet calcula mal el tamaño al montar | Invalidar el tamaño después del montaje y de cambios relevantes de layout. |
| Zoom excesivo con un único marcador | Usar un zoom máximo seguro y fallback centrado en Ayacucho. |
| Teselas no disponibles | Mostrar un mensaje comprensible sin bloquear el catálogo ni el detalle. |
| Destinos sin coordenadas | Omitir solo el marcador inválido, informar el conteo y conservar el destino en el catálogo. |
| Enlace externo inseguro | Construir la URL desde coordenadas numéricas validadas y usar `noopener noreferrer`. |
| Popup inaccesible | Garantizar contenido textual, botones con nombre accesible y uso mediante teclado. |
| Regresión por CSS global de Leaflet | Encapsular estilos y verificar tarjetas, modales y rutas actuales. |

## 8. Criterios de éxito

1. `/mapa` muestra los destinos con coordenadas válidas en OpenStreetMap.
2. Existe exactamente un marcador por destino representado.
3. El mapa comienza en Ayacucho y ajusta sus límites al conjunto cargado.
4. Cada popup muestra nombre, categoría, imagen, **Ver detalles** y **Cómo llegar**.
5. **Ver detalles** abre el modal existente con el destino correcto.
6. El catálogo ofrece un acceso reconocible al mapa.
7. El modal muestra ubicación y un enlace externo de indicaciones.
8. La atribución de OpenStreetMap permanece visible.
9. La vista funciona desde 320 px y con teclado.
10. Las funcionalidades actuales conservan su comportamiento.
11. Las pruebas, lint y build pasan durante la futura implementación.
