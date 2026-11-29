# Evidencias pendientes para el informe final

Registro: 24 de noviembre de 2026.

Documento de destino: [informe-final.docx](informe-académico/informe-final.docx).

Este seguimiento recoge las capturas y evidencias pendientes después de incorporar los diagramas Mermaid. Todas las tareas siguen pendientes de implementación o ejecución verificable. Los diagramas actuales sustentan el diseño propuesto; no acreditan funcionamiento del software.

## Interfaz e integración

- [ ] **Login y panel por rol.** Capturar el acceso con cuentas ficticias de recepcionista, mecánico y administrador, mostrando las funciones disponibles. Incorporar en el capítulo 6.
- [ ] **Registro de cliente y vehículo.** Mostrar formularios, validaciones, confirmación y consulta posterior de los datos guardados mediante la API. Incorporar en el capítulo 6.
- [ ] **Creación de una orden.** Mostrar datos válidos, código generado, estado inicial y consulta posterior que confirme persistencia. Vincular con P12 y F01; incorporar en los capítulos 5 y 6 según corresponda.
- [ ] **Detalle de orden y acciones por rol.** Capturar las acciones disponibles según estado y usuario, incluidas las observaciones con autor y fecha. Incorporar en el capítulo 6.
- [ ] **Seguimiento y entrega.** Documentar el recorrido PENDIENTE → EN_REPARACION → LISTO_PARA_ENTREGA → ENTREGADO y comprobar fecha de entrega y estado final de solo lectura. Vincular con F02 y F03; incorporar en el capítulo 6.
- [ ] **Historial persistido.** Mostrar el historial del vehículo después de la entrega y de volver a consultar, con ordenamiento y paginación cuando correspondan. Incorporar en el capítulo 6.
- [ ] **Errores y recuperación.** Mostrar validaciones de formulario, conservación de datos ante rechazo y respuesta visible ante sesión vencida o fallo del backend. Vincular con F05 y F08; incorporar en el capítulo 6.

## API, permisos e integridad

- [ ] **Colección de API.** Guardar la colección de Postman o herramienta equivalente, su configuración de ejemplo sin secretos y los resultados reales de los casos P01–P31. Incorporar el resumen y las capturas relevantes en el capítulo 5.
- [ ] **Creación válida — 201.** Capturar petición, respuesta y recurso creado, sin mostrar tokens ni credenciales.
- [ ] **Entrada inválida — 400.** Capturar un rechazo por validación con detalles de campo y comprobar que no se guardaron cambios indebidos.
- [ ] **Sin sesión válida — 401.** Probar solicitudes sin token y con token vencido.
- [ ] **Sin permiso — 403.** Probar una operación prohibida por rol y el acceso directo de un mecánico a una orden ajena. La captura del menú oculto no basta: comprobar el rechazo de la API. Vincular con P17, P20 y F04.
- [ ] **Conflicto de negocio — 409.** Capturar duplicados, kilometraje menor o transición no permitida y comprobar que el recurso conserva su estado válido.
- [ ] **Conflicto de versiones.** Ejecutar dos cambios sobre la misma versión de una orden; comprobar que uno se aplica y el otro recibe 409. Guardar evidencia del estado final. Vincular con P28 y F06.
- [ ] **Creación concurrente.** Intentar crear dos órdenes abiertas para un mismo vehículo y verificar que solo se admite una. Vincular con P25.
- [ ] **Rollback.** Inducir un fallo controlado antes del commit y comprobar que no se guardan parcialmente la orden y el kilometraje. Conservar resultados de la prueba y consultas de verificación. Vincular con P26.
- [ ] **Baja lógica.** Demostrar bloqueos por relaciones activas y conservación del historial después de una desactivación permitida. Vincular con P30 y F07.

Las capturas seleccionadas se insertarán en el DOCX; el registro completo de ejecución y los archivos de prueba quedarán enlazados desde el repositorio. No es necesario llenar el informe con capturas repetidas de cada respuesta si una tabla de resultados y los artefactos permiten comprobarlas.

## Calidad, despliegue y cierre

- [ ] **Pruebas funcionales completas.** Ejecutar F01–F08 y registrar resultados, fallos, correcciones y reejecuciones. Incorporar en el capítulo 6.
- [ ] **Verificación de requisitos no funcionales.** Medir o revisar RNF01–RNF08 con el entorno y los datos definidos en el informe. Incorporar en los capítulos 7 y 8.
- [ ] **Mediciones de usabilidad y tiempos.** Ejecutar las tareas propuestas de consulta de historial y registro de orden. Solo añadir gráficos de tiempos o cumplimiento cuando existan datos registrados; identificar muestra, condiciones y método.
- [ ] **Aplicación desplegada por HTTPS.** Registrar URL de frontend y API, fecha, revisión del código y evidencia de acceso seguro. Incorporar en el capítulo 8.
- [ ] **Funcionamiento en el entorno final.** Repetir el flujo principal con los tres roles y desde otro dispositivo, comprobando conexión a la base y persistencia de datos. Incorporar en el capítulo 8.
- [ ] **Instalación reproducible y manual.** Ejecutar las instrucciones desde una revisión limpia; completar comandos reales y capturas de uso. Incorporar en los capítulos 7 y 8.
- [ ] **Repositorio y documentación de API.** Añadir enlaces verificables y la revisión evaluada; comprobar que otra persona pueda consultar el contrato y reproducir las pruebas.
- [ ] **Matrices de cumplimiento.** Actualizar RF01–RF10 y RNF01–RNF08 con resultados y referencias a evidencias. Mantener pendientes o fallos explícitos cuando corresponda; incorporar en los capítulos 7 y 8.
- [ ] **Conclusiones finales.** Ajustarlas a los resultados obtenidos. No afirmar mejoras reales del taller ni ahorros ambientales sin mediciones que los sustenten.

## Registro mínimo por evidencia

Para cada prueba o captura, registrar:

| Campo | Contenido |
|---|---|
| Identificador | Código de evidencia y caso de prueba relacionado. |
| Requisito | RF, RNF o criterio de aceptación que se comprueba. |
| Contexto | Fecha, entorno, revisión del código y rol utilizado. |
| Procedimiento | Datos ficticios y pasos necesarios para reproducirlo. |
| Resultado | Esperado, obtenido y estado: aprobado, fallido o bloqueado. |
| Soporte | Ruta de captura, registro, colección o resultado automatizado. |
| Seguimiento | Responsable, incidencia, corrección y reejecución si aplica. |

Se propone guardar estos soportes en `docs/evidencias/` cuando se generen. Antes de compartir capturas o registros, ocultar contraseñas, tokens y secretos. Insertar las imágenes dentro del Word con leyendas legibles; los enlaces al repositorio complementan las imágenes exigidas por la plantilla.

## Mantenimiento de diagramas

- [ ] Contrastar estados, cardinalidades, arquitectura, secuencia y despliegue con la implementación efectiva.
- [ ] Si cambia el diseño, actualizar las fuentes `.mmd`, regenerar SVG/PNG y reemplazar las imágenes incrustadas en el DOCX.
- [ ] Revisar numeración, referencias y legibilidad después de incorporar nuevas capturas.

Las fuentes y las instrucciones de generación están en [diagramas/README.md](diagramas/README.md). Como ampliaciones opcionales, podrían añadirse un wireframe de detalle de orden o un diagrama de actividad si aclaran aspectos que aún no estén explicados; no sustituyen las evidencias de ejecución anteriores.

## Actualización después del desarrollo inicial

El 24/11/2026 se implementó el MVP y se generaron pruebas y capturas locales. El estado comprobado, sus límites y los pendientes vigentes se describen en [estado-implementacion.md](estado-implementacion.md) y [evidencias/README.md](evidencias/README.md). Se conserva la lista anterior como referencia de lo que debe incorporarse y verificarse en el informe final; disponer de un archivo de evidencia no significa que ya esté insertado en el DOCX ni validado en MySQL o en Internet.

### Incorporación de imágenes al DOCX

El 24/11/2026 se insertaron las ocho capturas E01–E08 en el capítulo 6.5 de `informe-final.docx` (figuras 11–18). También se actualizaron el resumen de ejecución y las matrices de estado con los registros locales. La respuesta de error E08 conserva su identificación como simulada. Siguen pendientes las capturas específicas de Postman, la validación con MySQL/Compose, el despliegue HTTPS y las mediciones finales.
