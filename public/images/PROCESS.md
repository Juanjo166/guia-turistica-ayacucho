# Proceso de optimización

1. Descargar las fuentes verificadas de Wikimedia Commons con los nombres indicados en `ATTRIBUTION.md` a una carpeta temporal fuera de `public/`.
2. Ejecutar `python scripts/optimize_images.py --source-dir <carpeta>` desde la raíz del proyecto.
3. El script corrige orientación, recorta con Lanczos, elimina metadatos al reexportar y reduce calidad hasta respetar el presupuesto.
4. Ejecutar `python scripts/verify_images.py` para verificar formato, dimensiones, peso y portadas únicas antes del build.

Las portadas y galerías se exportan en proporción 3:2. El recorte predeterminado es centrado; los encuadres secundarios derivados desplazan ligeramente el centro para destacar detalles distintos. No hay excepciones CSS a `object-position: center`.

## Excepción documentada

`Mirador del Cerro Acuchimay.jpg` es la única fotografía libre y verificable encontrada que identifica inequívocamente el mirador. Su original de Commons mide 640×480 px. Para no ampliarlo artificialmente, los tres derivados se exportan a 600×400 px. Cumplen formato, proporción y peso, aunque quedan por debajo de la dimensión recomendada de 1200×800 px.
