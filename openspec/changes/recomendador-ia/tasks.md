# Plan de Tareas: Recomendador de Viajes

**Cambio**: `recomendador-ia`  
**Estado de Implementación**: Implementado; verificación externa pendiente (`IMPLEMENTED`)  

> Las tareas se marcan únicamente después de verificar sus criterios. Permanecen pendientes la validación en Supabase real con dos usuarios y las auditorías manuales de responsive y accesibilidad.

---

## Fase 1: Contratos y modelo de reglas

- [x] **T-1.1**: Auditar el catálogo, modal de detalle, autenticación y flujo actual de `AddToTripDialog` antes de definir integraciones.
- [x] **T-1.2**: Definir constantes y validación pura para tipo de turismo, días, presupuesto, actividad y compañía.
- [x] **T-1.3**: Crear descriptores locales por ID estable con turismo, presupuesto, actividad, compañía y días adecuados.
- [x] **T-1.4**: Definir pesos, límite de resultados y desempate determinista del motor local.
- [x] **T-1.5**: Implementar motivos derivados exclusivamente de factores coincidentes y una explicación honesta para reglas de respaldo.
- [x] **T-1.6**: Validar que cada descriptor referencia un destino real y que no duplica información de presentación del catálogo.
- [x] **T-1.7**: Definir el contrato normalizado `recommendationProvider` compatible con adaptadores locales y remotos.
- [x] **T-1.8**: Implementar el adaptador local sin `fetch`, SDK externo, aleatoriedad ni claves de API.

## Fase 2: Persistencia opcional y seguridad

- [x] **T-2.1**: Crear una migración reproducible para `public.user_recommendation_preferences` con una fila por usuario.
- [x] **T-2.2**: Añadir restricciones `check` para todos los valores enumerados y para días entre 1 y 3.
- [x] **T-2.3**: Habilitar RLS y definir políticas de `select`, `insert`, `update` y `delete` limitadas por `auth.uid()`.
- [x] **T-2.4**: Revocar acceso anónimo y conceder al rol autenticado únicamente los privilegios necesarios.
- [x] **T-2.5**: Implementar lectura, `upsert` y eliminación de preferencias propias filtradas por la sesión.
- [x] **T-2.6**: Mantener la opción de guardado desmarcada por defecto y evitar toda persistencia sin consentimiento explícito.
- [x] **T-2.7**: Precargar preferencias propias sin generar recomendaciones automáticamente.
- [x] **T-2.8**: Limpiar preferencias privadas y descartar respuestas tardías al cerrar sesión o cambiar de usuario.
- [x] **T-2.9**: Traducir errores de sesión, RLS, red, validación y servicio a mensajes seguros en español.
- [ ] **T-2.10**: Verificar con dos usuarios que ninguno pueda leer, sobrescribir o eliminar las preferencias del otro.

## Fase 3: Formulario y estado de recomendación

- [x] **T-3.1**: Crear la vista pública `/recomendador` e integrarla con la navegación existente.
- [x] **T-3.2**: Crear un formulario breve con `fieldset` y `legend` para las cinco preferencias obligatorias.
- [x] **T-3.3**: Limitar número de días a 1, 2 o 3 y mostrar etiquetas comprensibles para todos los valores.
- [x] **T-3.4**: Implementar validación accesible, resumen de errores y asociación con los grupos correspondientes.
- [x] **T-3.5**: Implementar generación explícita, bloqueo de doble envío y descarte de respuestas tardías.
- [x] **T-3.6**: Distinguir carga del catálogo, carga de preferencias, listo, generando, resultados, vacío y error recuperable.
- [x] **T-3.7**: Marcar u ocultar resultados desactualizados cuando cambien las preferencias después de generar.
- [x] **T-3.8**: Mostrar consentimiento de guardado y solicitar login sin perder respuestas cuando un visitante intente usarlo.
- [x] **T-3.9**: Mostrar estados independientes de guardado, éxito y error sin eliminar resultados válidos.

## Fase 4: Resultados e integración con viajes

- [x] **T-4.1**: Reconciliar cada resultado con el catálogo y descartar de forma segura IDs ausentes o duplicados.
- [x] **T-4.2**: Crear tarjetas con nombre, categoría, imagen y entre uno y tres motivos específicos.
- [x] **T-4.3**: Mostrar un resumen de las preferencias utilizadas sin presentar el puntaje como probabilidad.
- [x] **T-4.4**: Implementar estados sin coincidencias y alternativas de respaldo con lenguaje transparente.
- [x] **T-4.5**: Integrar “Ver detalles” mediante el mecanismo existente sin crear una copia incompatible del modal.
- [x] **T-4.6**: Integrar “Agregar al viaje” mediante `AddToTripDialog` y la autenticación existentes.
- [x] **T-4.7**: Confirmar que duplicados, selección de día y RLS continúan bajo las reglas del planificador.
- [x] **T-4.8**: Mantener recomendaciones visibles cuando falle únicamente el guardado de preferencias o la acción privada.

## Fase 5: Proveedor futuro, accesibilidad y estilos

- [x] **T-5.1**: Crear una fábrica o punto de configuración que seleccione proveedor sin acoplar componentes al motor local.
- [x] **T-5.2**: Validar la salida de proveedores contra esquema, catálogo, límite de resultados y longitud de motivos.
- [x] **T-5.3**: Implementar timeout/cancelación y manejo seguro de proveedor no disponible para una integración futura.
- [x] **T-5.4**: Documentar que una clave futura debe residir en servidor o Edge Function y nunca en variables públicas de Vite.
- [x] **T-5.5**: Aplicar estilos responsivos con tokens existentes a formulario, estados, resumen y tarjetas.
- [ ] **T-5.6**: Verificar uso desde 320 px sin desplazamiento horizontal ni controles inaccesibles.
- [ ] **T-5.7**: Verificar orden de foco, teclado, etiquetas, anuncios dinámicos y contraste de motivos/estados.
- [x] **T-5.8**: Respetar `prefers-reduced-motion` y conservar áreas táctiles adecuadas.

## Fase 6: Pruebas y cierre

- [x] **T-6.1**: Añadir pruebas de validación para cada valor permitido, ausente e inválido.
- [x] **T-6.2**: Añadir pruebas del motor para puntajes, desempates, límites, determinismo y reglas de respaldo.
- [x] **T-6.3**: Añadir pruebas que demuestren que cada explicación procede de factores coincidentes.
- [x] **T-6.4**: Añadir pruebas de cobertura y reconciliación entre descriptores y catálogo.
- [x] **T-6.5**: Añadir pruebas del contrato para adaptador local, cancelación, error e IDs inválidos de un proveedor simulado.
- [x] **T-6.6**: Añadir pruebas de migración para esquema, restricciones, privilegios y RLS por propietario.
- [x] **T-6.7**: Añadir pruebas del servicio de preferencias para lectura, `upsert`, eliminación, errores y sesión ausente.
- [x] **T-6.8**: Añadir pruebas de estado para precarga, consentimiento, generación, cambios posteriores, logout y respuestas tardías.
- [x] **T-6.9**: Añadir pruebas de la UI para formulario, errores, carga, resultados, vacío y reintento.
- [x] **T-6.10**: Añadir pruebas de integración para detalle, login y agregar recomendaciones a itinerarios sin duplicar lógica.
- [ ] **T-6.11**: Verificar en Supabase real guardado opcional y aislamiento con dos usuarios.
- [ ] **T-6.12**: Auditar manualmente teclado, foco, lector de pantalla básico y responsive en móvil, tablet y escritorio.
- [x] **T-6.13**: Confirmar mediante pruebas y diff que autenticación, catálogo, favoritos, reseñas, mapa, cuenta e itinerarios mantienen su comportamiento.
- [x] **T-6.14**: Ejecutar `npm test` y resolver únicamente regresiones relacionadas con este cambio.
- [x] **T-6.15**: Ejecutar `npm run lint` y resolver las incidencias introducidas.
- [x] **T-6.16**: Ejecutar `npm run build` y confirmar la compilación de producción.
