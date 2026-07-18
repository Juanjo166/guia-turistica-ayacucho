# Especificación: Ajustes Visuales de Imágenes

**Cambio**: `ajustes-visuales-imagenes`  
**Versión**: 1.0.0  
**Estado**: Propuesto (`PROPOSED`)  

---

## 1. Propósito

Definir los requisitos verificables para corregir, localizar, optimizar y presentar de forma consistente las imágenes de la Guía Turística Ayacucho antes de la fase formal de pruebas, sin alterar la funcionalidad existente.

## 2. Requisitos funcionales de presentación

### RF-IMG-01: Correspondencia con el destino

- Cada destino DEBE disponer de una portada que represente el lugar indicado.
- Las fotografías incorrectas, ambiguas o correspondientes a otro lugar DEBEN reemplazarse.
- Dos destinos distintos NO DEBEN compartir la misma portada.
- La correspondencia y el permiso de uso DEBEN quedar documentados.

#### Escenario: portadas diferenciadas

- **DADO** que el catálogo muestra todos los destinos,
- **CUANDO** se comparan sus tarjetas,
- **ENTONCES** cada una muestra una portada local única y correspondiente a su nombre.

### RF-IMG-02: Recursos locales

- Las imágenes del catálogo mock, hero principal y galerías mock DEBEN residir bajo `public/images`.
- Las rutas locales DEBEN ser estables, legibles y estar organizadas por destino o superficie.
- Estas superficies NO DEBEN depender de URLs externas después del cambio.
- Las URLs remotas recibidas desde Supabase PUEDEN continuar siendo compatibles, siempre con respaldo local.

### RF-IMG-03: Imagen de respaldo

- El sistema DEBE disponer de `/images/fallback/destination-fallback.webp`.
- Cuando una imagen no cargue, DEBE sustituirse por el fallback sin alterar las proporciones del contenedor.
- El reemplazo DEBE ejecutarse como máximo una vez para evitar ciclos si falla el propio fallback.
- El usuario NO DEBE ver el icono nativo de imagen rota cuando el respaldo existe.

#### Escenario: recurso inexistente

- **DADO** un destino cuya ruta de imagen devuelve error,
- **CUANDO** el navegador dispara el evento de carga fallida,
- **ENTONCES** se muestra el respaldo local manteniendo el tamaño y el texto alternativo útil.

### RF-IMG-04: Proporciones y resolución

- Las portadas y miniaturas de galería DEBEN utilizar una proporción visual 3:2.
- El hero principal DEBE utilizar una fuente apropiada para 16:9.
- Los contenedores DEBEN reservar espacio antes de finalizar la descarga.
- Una imagen NO DEBE deformarse para llenar el contenedor.
- La fuente utilizada NO DEBE tener una resolución inferior a la necesaria para su mayor tamaño de presentación previsto.

### RF-IMG-05: Recorte

- Las imágenes que llenan tarjetas, hero o banners DEBEN usar `object-fit: cover` o un comportamiento equivalente para fondos.
- El recorte predeterminado DEBE centrarse.
- `object-position` solo DEBE apartarse del centro cuando sea necesario para conservar el sujeto principal.
- El recorte NO DEBE ocultar el elemento que identifica al destino.

### RF-IMG-06: Textos alternativos

- Cada imagen informativa DEBE tener un texto alternativo que describa el contenido visible y su relación con el destino.
- Los textos NO DEBEN limitarse a numeraciones como “vista 2”.
- Las imágenes decorativas DEBEN usar texto alternativo vacío cuando se representen mediante `<img>`.
- El fallback DEBE conservar una descripción comprensible del destino mostrado.

#### Escenario: galería accesible

- **DADO** un lector de pantalla en el modal,
- **CUANDO** recorre la galería,
- **ENTONCES** recibe una descripción distinta y útil para cada fotografía informativa.

### RF-IMG-07: Optimización

- Los recursos locales DEBEN utilizar WebP como formato base, salvo que una excepción esté documentada.
- Las portadas y galerías DEBEN apuntar a un peso máximo de 180 KB por archivo.
- El hero DEBE apuntar a un peso máximo de 350 KB.
- Los metadatos innecesarios DEBEN eliminarse.
- Las imágenes fuera del primer viewport DEBEN utilizar carga diferida.
- La imagen principal DEBE cargarse con prioridad suficiente para evitar retrasar el contenido visible.

### RF-IMG-08: Superficies cubiertas

La revisión DEBE cubrir como mínimo:

1. hero o sección principal;
2. portadas de `DestinationCard`;
3. banner de `DestinationDetailModal`;
4. galería secundaria del modal;
5. fallback compartido.

### RF-IMG-09: Responsividad

- Las imágenes DEBEN permanecer dentro de sus contenedores desde 320 px de ancho.
- El catálogo DEBE conservar una, dos y tres columnas en sus breakpoints actuales.
- El modal móvil DEBE mantener un recorte legible sin desbordamiento horizontal.
- La carga del recurso NO DEBE causar saltos relevantes de altura.

### RF-IMG-10: Preservación funcional

- El cambio NO DEBE modificar búsqueda, filtros, ordenamiento, selección de destinos, autenticación ni navegación.
- El modal DEBE conservar sus mecanismos actuales de apertura, cierre y foco.
- No se DEBEN modificar archivos dentro de `tests`.
- No se DEBEN añadir casos de prueba funcional en este cambio.

## 3. Requisitos de estructura

### RE-IMG-01: Convención de rutas

Cada destino utilizará:

```text
/images/destinations/<slug>/cover.webp
/images/destinations/<slug>/gallery-01.webp
/images/destinations/<slug>/gallery-02.webp
```

Los recursos compartidos utilizarán:

```text
/images/ui/hero-ayacucho.webp
/images/fallback/destination-fallback.webp
```

### RE-IMG-02: Atribución

`public/images/ATTRIBUTION.md` DEBE registrar para cada archivo:

- nombre local;
- destino o uso;
- descripción del contenido;
- autor o institución;
- fuente original;
- licencia o permiso;
- fecha de consulta.

## 4. Requisitos no funcionales

### RNF-IMG-01: Rendimiento

- La incorporación de assets NO DEBE provocar una descarga inicial de todas las galerías.
- Deben declararse dimensiones o proporciones para reducir layout shift.
- No deben conservarse archivos originales sin optimizar dentro de las rutas públicas.

### RNF-IMG-02: Accesibilidad

- Los textos alternativos deben ser significativos, concisos y no redundantes con el texto adyacente.
- El contenido textual sobre imágenes debe conservar contraste suficiente después de cambiar la fotografía.
- El fallback no debe comunicar el error únicamente mediante color.

### RNF-IMG-03: Mantenibilidad

- El manejo de errores de imagen DEBE centralizarse en un componente presentacional reutilizable.
- Los nombres de archivo y carpetas DEBEN derivarse de slugs estables.
- El proceso de optimización y la procedencia de recursos DEBEN quedar documentados.

## 5. Criterios globales de aceptación

El cambio se considerará terminado cuando:

1. todos los destinos mock tengan portada local única, correcta y optimizada;
2. hero, tarjetas y modal no dependan de URLs externas;
3. una imagen fallida muestre el fallback local;
4. proporciones y recortes sean consistentes en los tres rangos responsive;
5. todas las imágenes informativas tengan textos alternativos específicos;
6. dimensiones y pesos cumplan el presupuesto o tengan una excepción documentada;
7. el diff confirme que no se modificaron funcionalidades ni archivos de pruebas;
8. lint y build terminen correctamente como controles de integridad.

