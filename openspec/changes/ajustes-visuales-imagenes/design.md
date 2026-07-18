# Diseño: Ajustes Visuales de Imágenes

**Cambio**: `ajustes-visuales-imagenes`  
**Estado**: Diseño propuesto  
**Ámbito**: Presentación y assets; sin cambios funcionales

---

## 1. Decisiones principales

### 1.1 Ubicación de los recursos

Se utilizará `public/images` porque los datos de destinos almacenan rutas como cadenas y deben poder referenciar archivos mediante URLs estables sin imports dinámicos.

```text
public/images/
├── destinations/
│   ├── aguas-turquesas-millpu/
│   │   ├── cover.webp
│   │   ├── gallery-01.webp
│   │   └── gallery-02.webp
│   ├── pampa-ayacucho/
│   ├── complejo-wari/
│   ├── vilcashuaman/
│   ├── catedral-huamanga/
│   ├── casona-boza-solis/
│   ├── templo-santo-domingo/
│   └── mirador-acuchimay/
├── ui/
│   └── hero-ayacucho.webp
└── fallback/
    └── destination-fallback.webp
```

Los nombres serán ASCII, en minúsculas y con guiones. No se almacenarán copias con nombres ambiguos como `image1` o `foto-final`.

### 1.2 Fuente y correspondencia

Cada recurso debe aprobar dos comprobaciones antes de incorporarse:

1. **Correspondencia**: el lugar o elemento mostrado debe poder asociarse al destino mediante una fuente confiable o metadatos del proveedor.
2. **Permiso de uso**: la licencia debe permitir su inclusión en el proyecto.

Se mantendrá `public/images/ATTRIBUTION.md` con destino, archivo, descripción, autor, URL de origen, licencia y fecha de consulta. Si una fotografía no puede verificarse, no se utilizará aunque su calidad estética sea alta.

### 1.3 Formatos, dimensiones y presupuesto

| Uso | Proporción objetivo | Dimensión recomendada | Peso objetivo |
|---|---:|---:|---:|
| Portada de tarjeta | 3:2 | 1200 × 800 px | ≤ 180 KB |
| Hero principal | 16:9 | 1920 × 1080 px | ≤ 350 KB |
| Hero del modal | 3:2 | 1600 × 1067 px | ≤ 280 KB |
| Miniaturas de galería | 3:2 | 1200 × 800 px | ≤ 180 KB |
| Fallback | 3:2 | 1200 × 800 px | ≤ 100 KB |

WebP será el formato base. AVIF podrá añadirse como variante si la aplicación utiliza `<picture>` y la reducción de peso justifica mantener ambos archivos. No se incluirán originales de varios megabytes en `public`.

### 1.4 Recorte visual

Los contenedores establecerán `aspect-ratio` para reservar espacio antes de cargar:

- tarjetas y miniaturas: `3 / 2`;
- hero principal: altura adaptativa con un mínimo definido;
- banner del modal: `3 / 2` en escritorio y un recorte vertical controlado en móvil.

Las imágenes usarán:

```css
width: 100%;
height: 100%;
object-fit: cover;
```

El valor predeterminado de `object-position` será `center`. Solo se crearán excepciones documentadas cuando el sujeto principal quede fuera del encuadre en algún breakpoint.

### 1.5 Respaldo de carga

Se creará un componente presentacional reutilizable, por ejemplo `SafeImage`, responsable de:

- renderizar `src`, `alt`, dimensiones y propiedades de carga;
- sustituir una imagen fallida por `/images/fallback/destination-fallback.webp`;
- evitar reintentos recursivos si también falla el fallback;
- conservar el texto alternativo original, añadiendo contexto de respaldo solo si fuera necesario;
- admitir clases existentes para no alterar el layout.

El fallback no modificará el objeto de destino ni el estado funcional del catálogo. Para imágenes CSS de fondo se definirá un color/degradado de respaldo previo al recurso local.

### 1.6 Carga y prioridad

- La imagen principal del hero se cargará con prioridad alta y no utilizará lazy loading.
- Las portadas de tarjetas y galerías fuera del primer viewport utilizarán `loading="lazy"` y `decoding="async"`.
- Se declararán `width`, `height` o `aspect-ratio` para reducir cambios de layout.
- No se precargarán todas las imágenes del catálogo.
- El modal cargará sus imágenes únicamente al abrirse, respetando el lazy loading de la galería secundaria.

## 2. Mapeo por superficie

| Superficie | Estado actual | Ajuste previsto |
|---|---|---|
| Hero principal | Fondo CSS remoto | Recurso local verificado, optimizado y con respaldo cromático. |
| Tarjetas | `image_url` externo; existen repeticiones | Portada local única por destino mediante `SafeImage`. |
| Hero del modal | Reutiliza la portada | Puede usar portada o variante local de mayor resolución; fallback compartido. |
| Galería del modal | URLs externas y alt ordinal | Recursos locales con descripciones específicas por fotografía. |
| Skeleton | No contiene imagen real | Se conserva sin cambios funcionales. |

## 3. Modelo de datos visual

Se mantendrán `image_url` y `gallery_urls` para no alterar contratos existentes. En los datos mock sus valores pasarán a rutas locales absolutas desde la raíz pública.

Para textos alternativos específicos se añadirán únicamente metadatos presentacionales:

```javascript
{
  image_url: '/images/destinations/aguas-turquesas-millpu/cover.webp',
  image_alt: 'Pozas turquesas de Millpu entre paredes de piedra caliza',
  gallery: [
    {
      url: '/images/destinations/aguas-turquesas-millpu/gallery-01.webp',
      alt: 'Sendero de piedra junto a las pozas de Millpu'
    }
  ]
}
```

La adaptación debe conservar compatibilidad con `gallery_urls` proveniente de Supabase durante esta iteración. Si faltan metadatos descriptivos, se utilizará un fallback textual específico basado en el nombre y contexto del destino, no un texto vacío.

## 4. Accesibilidad

- Portadas y galerías informativas tendrán textos alternativos breves y descriptivos.
- No se utilizarán expresiones redundantes como “imagen de” o “foto de”.
- Una misma fotografía repetida dentro de una vista no repetirá información innecesaria al lector de pantalla.
- Imágenes puramente decorativas usarán `alt=""` cuando se rendericen como `<img>`; los fondos CSS no recibirán texto alternativo.
- El fallback conservará una descripción útil del destino.
- El recorte visual no debe ocultar información textual ni reducir contraste de títulos superpuestos.

## 5. Responsividad

Se revisarán al menos estos anchos:

- 320–639 px: una columna, modal de pantalla completa y recorte vertical controlado;
- 640–1023 px: dos columnas y modal adaptado;
- 1024 px o superior: tres columnas y hero/modal amplios.

La imagen no definirá por sí sola el ancho del componente. Los contenedores controlarán proporción y overflow, evitando desbordamientos horizontales.

## 6. Proceso de optimización

1. Obtener el recurso con licencia compatible.
2. Corregir orientación y recortar al encuadre objetivo.
3. Redimensionar sin aumentar artificialmente una fuente pequeña.
4. Eliminar metadatos innecesarios.
5. Exportar a WebP con calidad visual suficiente.
6. Comprobar dimensiones, peso, nitidez y bandas de color.
7. Registrar procedencia en `ATTRIBUTION.md`.
8. Comparar visualmente en hero, tarjeta y modal.

El procedimiento debe ser reproducible mediante una herramienta documentada; no se dependerá de una edición manual imposible de repetir.

## 7. Compatibilidad y límites

- No se cambiarán IDs, filtros, estados React, servicios de autenticación ni comportamiento de modales.
- No se modificarán archivos dentro de `tests`.
- No se alterará la suite ni la configuración de pruebas.
- Las rutas remotas procedentes de Supabase seguirán siendo aceptadas, pero estarán cubiertas por fallback.
- Este cambio no migra archivos a Supabase Storage.

## 8. Verificación previa a pruebas formales

La validación de este cambio será visual y técnica, no una nueva fase de pruebas funcionales:

1. comprobar existencia de cada archivo referenciado;
2. verificar que no haya portadas duplicadas entre destinos;
3. simular una ruta rota y observar el fallback;
4. revisar texto alternativo y dimensiones declaradas;
5. medir dimensiones y pesos contra el presupuesto;
6. revisar hero, catálogo y modal en los tres rangos responsive;
7. ejecutar lint y build como controles de integridad, sin modificar pruebas.

