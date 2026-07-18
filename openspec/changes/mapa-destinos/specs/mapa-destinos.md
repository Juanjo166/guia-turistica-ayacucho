# Especificación: Mapa de Destinos

**Cambio**: `mapa-destinos`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)

---

## 1. Propósito

Definir el comportamiento observable, el contrato de datos y las restricciones de integración para representar los destinos de Ayacucho en un mapa público construido con Leaflet y OpenStreetMap. Los términos **DEBE**, **NO DEBE** y **DEBERÁ** expresan requisitos obligatorios.

## 2. Requisitos funcionales

### RF-MAP-01: Vista pública del mapa

- El sistema DEBE proporcionar una vista pública en `/mapa`.
- La vista DEBE usar Leaflet como biblioteca cartográfica.
- La capa base DEBE utilizar teselas de OpenStreetMap mediante HTTPS.
- La atribución de OpenStreetMap DEBE permanecer visible y legible.
- La vista NO DEBE requerir autenticación.

#### Escenario: acceso directo

- **DADO** un visitante sin sesión,
- **CUANDO** abre `/mapa`,
- **ENTONCES** puede consultar el mapa y sus marcadores,
- **Y** no se le solicita iniciar sesión para explorar.

### RF-MAP-02: Centro inicial en Ayacucho

- Antes de disponer de marcadores, el mapa DEBE centrarse en una coordenada de referencia de Ayacucho.
- El zoom inicial DEBE mostrar contexto urbano o regional suficiente.
- Si no existen destinos con coordenadas válidas, el mapa DEBE conservar ese centro.
- La coordenada inicial DEBE definirse como constante documentada y no repetirse de forma inconsistente.

### RF-MAP-03: Marcadores de destinos

- Cada destino con latitud y longitud válidas DEBE producir exactamente un marcador.
- Un destino NO DEBE producir más de un marcador.
- Un destino con coordenadas ausentes, no finitas o fuera de rango NO DEBE romper el mapa.
- Los destinos omitidos DEBEN contabilizarse y comunicarse textualmente.
- Crear los marcadores NO DEBE ejecutar una consulta de datos por destino.

#### Escenario: catálogo completamente georreferenciado

- **DADO** ocho destinos con coordenadas válidas,
- **CUANDO** termina la carga,
- **ENTONCES** el mapa contiene ocho marcadores,
- **Y** el resumen anuncia ocho destinos representados.

#### Escenario: coordenada inválida

- **DADO** un destino sin longitud válida,
- **CUANDO** se construyen los marcadores,
- **ENTONCES** ese destino se omite del mapa,
- **Y** los demás destinos continúan visibles,
- **Y** la vista informa que existe un destino omitido.

### RF-MAP-04: Ajuste automático de zoom

- Después de cargar dos o más marcadores, el mapa DEBE ajustar sus límites para mostrarlos conjuntamente.
- El ajuste DEBE aplicar padding para evitar que marcadores y popups queden pegados al borde.
- El zoom resultante DEBE tener un máximo que evite acercamientos excesivos.
- Con un solo marcador, el mapa DEBE centrarlo usando un zoom seguro.
- El cálculo DEBE ejecutarse cuando el contenedor tenga dimensiones válidas.

#### Escenario: destinos dispersos

- **DADO** destinos ubicados en Huamanga y provincias de Ayacucho,
- **CUANDO** se muestran sus marcadores,
- **ENTONCES** el mapa ajusta la vista para incluir todas las ubicaciones válidas.

### RF-MAP-05: Contenido del marcador

- Al activar un marcador, el sistema DEBE abrir un popup asociado al destino.
- El popup DEBE mostrar nombre, categoría e imagen.
- La imagen DEBE tener texto alternativo apropiado y dimensiones reservadas.
- El contenido DEBE construirse sin inyectar HTML no confiable.
- El popup DEBE incluir **Ver detalles** y **Cómo llegar**.

#### Escenario: abrir popup

- **DADO** el marcador de Millpu,
- **CUANDO** el usuario lo activa,
- **ENTONCES** el popup identifica Millpu por nombre, categoría e imagen,
- **Y** ofrece abrir su detalle y consultar indicaciones.

### RF-MAP-06: Ver detalles desde el mapa

- **Ver detalles** DEBE abrir el `DestinationDetailModal` existente con el destino correcto.
- Abrir el modal NO DEBE desmontar ni reinicializar el mapa.
- Cerrar el modal DEBE devolver el foco al control que lo abrió cuando siga disponible.
- El modal DEBE conservar galería, datos prácticos, reseñas y demás funciones existentes.

### RF-MAP-07: Cómo llegar

- Cada destino con coordenadas válidas DEBE ofrecer un enlace **Cómo llegar**.
- El enlace DEBE dirigirse a un servicio externo de OpenStreetMap mediante una URL construida con latitud y longitud validadas.
- DEBE abrirse en una pestaña nueva con `rel="noopener noreferrer"`.
- Su nombre accesible DEBE incluir el nombre del destino e indicar que abre un sitio externo.
- El sistema NO DEBE solicitar ni transmitir la ubicación actual del usuario.
- La URL NO DEBE construirse con texto arbitrario no validado.

#### Escenario: abrir indicaciones

- **DADO** un destino con coordenadas válidas,
- **CUANDO** el usuario activa **Cómo llegar**,
- **ENTONCES** se abre OpenStreetMap en otra pestaña con el destino indicado,
- **Y** la aplicación original permanece disponible.

### RF-MAP-08: Acceso desde catálogo

- El catálogo DEBE ofrecer una acción visible **Ver mapa** que navegue a `/mapa`.
- La acción DEBE ser un enlace navegable y operable con teclado.
- Añadirla NO DEBE sustituir ni modificar búsqueda, filtros, ordenamiento o conteo de resultados.
- La vista del mapa DEBE ofrecer un enlace de regreso al catálogo.

### RF-MAP-09: Ubicación en el modal de detalle

- El modal DEBE continuar mostrando el texto descriptivo de ubicación.
- Si el destino tiene coordenadas válidas, DEBE mostrar una acción **Cómo llegar** usando la misma utilidad del mapa.
- La información NO DEBE duplicarse de forma contradictoria entre modal y popup.
- Un destino sin coordenadas DEBE conservar su texto de ubicación sin mostrar un enlace inválido.

### RF-MAP-10: Estados de la vista

- `/mapa` DEBE distinguir carga de destinos, inicialización, mapa listo, vacío y error.
- Si solo algunos destinos carecen de coordenadas, el mapa DEBE seguir disponible.
- Un error recuperable DEBE ofrecer reintento o acceso de regreso al catálogo.
- Los mensajes NO DEBEN exponer trazas, claves, consultas o detalles internos.
- Un fallo del mapa NO DEBE bloquear las demás rutas de la aplicación.

### RF-MAP-11: Preservación de funcionalidades actuales

- El cambio NO DEBE modificar el comportamiento de búsqueda, filtros, ordenamiento o tarjetas del catálogo salvo añadir el acceso al mapa.
- El cambio NO DEBE alterar autenticación, favoritos, reseñas o itinerarios.
- El cambio NO DEBE alterar el ciclo de apertura/cierre del detalle salvo añadir la ubicación cartográfica.
- La carga de Leaflet NO DEBE impedir utilizar las rutas no cartográficas.
- No se DEBE añadir una dependencia de mapas comerciales de pago.

## 3. Contrato obligatorio de datos

### Campos de `public.destinations`

| Campo | Tipo | Requisitos |
|---|---|---|
| `latitude` | `double precision` o equivalente | Valor finito entre -90 y 90. |
| `longitude` | `double precision` o equivalente | Valor finito entre -180 y 180. |

- Latitud y longitud DEBEN existir como pareja: ambas presentes o ambas ausentes durante una migración gradual.
- Los destinos incluidos inicialmente DEBEN terminar la migración con ambas coordenadas válidas.
- Las restricciones DEBEN existir en la base de datos, no solo en JavaScript.
- La migración NO DEBE revocar la lectura pública actual de destinos.
- El catálogo local de respaldo DEBE respetar el mismo contrato.

### Normalización frontend

- El servicio DEBE convertir representaciones numéricas válidas a `Number`.
- `NaN`, `Infinity`, strings vacíos y valores fuera de rango DEBEN considerarse inválidos.
- La validación DEBE ser una utilidad pura y reutilizable.
- Los componentes cartográficos NO DEBEN interpretar directamente formatos crudos de Supabase.

## 4. Requisitos de integración cartográfica

### RI-MAP-01: Ciclo de vida Leaflet

- Solo DEBE existir una instancia Leaflet por contenedor montado.
- La capa de teselas y los listeners DEBEN retirarse al desmontar.
- Actualizar destinos NO DEBE dejar marcadores obsoletos o duplicados.
- El mapa DEBE invalidar su tamaño después de que el layout sea estable.

### RI-MAP-02: OpenStreetMap

- La URL de teselas DEBE usar HTTPS.
- La atribución DEBE enlazar a OpenStreetMap y permanecer visible.
- La implementación DEBE respetar límites razonables de uso y NO DEBE descargar teselas para uso sin conexión.
- No se DEBE ocultar, cubrir o eliminar el control de atribución.

### RI-MAP-03: Seguridad del contenido

- Nombre, categoría, URL y texto alternativo NO DEBEN insertarse como HTML sin escapar.
- URLs de imagen DEBEN pasar por el mecanismo seguro existente o una validación equivalente.
- URLs externas DEBEN construirse desde números validados.
- Enlaces de nueva pestaña DEBEN impedir acceso a `window.opener`.

## 5. Requisitos no funcionales

### RNF-MAP-01: Accesibilidad

- La página DEBE tener estructura semántica y título principal único.
- Controles, marcadores, popups y acciones DEBEN funcionar con teclado.
- El foco visible NO DEBE quedar oculto por estilos Leaflet.
- El resultado de carga y el conteo de destinos DEBEN anunciarse textualmente.
- El mapa DEBE tener una alternativa clara para volver al catálogo.
- La información esencial NO DEBE depender únicamente de la posición visual.

### RNF-MAP-02: Responsividad

- La vista DEBE ser utilizable desde 320 px.
- El contenedor DEBE conservar una altura útil en móvil, tablet y escritorio.
- Los popups NO DEBEN exceder el ancho disponible.
- Botones y enlaces DEBEN conservar áreas táctiles suficientes.
- La atribución NO DEBE quedar recortada u oculta.
- La página NO DEBE provocar desplazamiento horizontal obligatorio.

### RNF-MAP-03: Rendimiento

- Los destinos DEBEN obtenerse en una consulta compartida, no por marcador.
- La instancia Leaflet NO DEBE recrearse por renders ordinarios.
- La ruta cartográfica PUEDE usar carga diferida para reducir el impacto sobre el bundle inicial.
- Las imágenes de popup DEBEN evitar descargas innecesarias antes de mostrarse cuando sea viable.

### RNF-MAP-04: Mantenibilidad

- La validación de coordenadas y construcción de URLs DEBEN ser utilidades puras.
- La lógica imperativa Leaflet DEBE permanecer encapsulada.
- La vista DEBE consumir el contrato normalizado de destinos.
- Migración, datos y atribución DEBEN quedar reproducibles y documentados.

### RNF-MAP-05: Privacidad

- El mapa NO DEBE solicitar geolocalización del usuario.
- No se DEBEN almacenar búsquedas de ruta ni coordenadas personales.
- Los enlaces externos solo DEBEN incluir la ubicación pública del destino.

## 6. Criterios globales de aceptación

El cambio se considerará terminado únicamente cuando:

1. `/mapa` cargue Leaflet con teselas y atribución de OpenStreetMap;
2. todos los destinos iniciales tengan coordenadas verificadas y un marcador correspondiente;
3. centro inicial, límites automáticos y zoom seguro funcionen con cero, uno y múltiples destinos;
4. cada popup muestre nombre, categoría, imagen, **Ver detalles** y **Cómo llegar**;
5. el modal compartido se abra correctamente y muestre ubicación e indicaciones;
6. el catálogo permita navegar al mapa sin alterar sus controles;
7. coordenadas inválidas y fallos cartográficos produzcan estados seguros y comprensibles;
8. teclado, foco, atribución y responsive funcionen desde 320 px;
9. autenticación, favoritos, reseñas e itinerarios conserven su comportamiento;
10. pruebas automatizadas, `npm run lint` y `npm run build` finalicen correctamente.
