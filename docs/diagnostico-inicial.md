# Diagnóstico inicial de MotorPlus Gestión

Fecha de revisión: 24 de noviembre de 2026.

Este documento conserva los hallazgos de la revisión inicial del informe y las recomendaciones para comenzar el desarrollo. Es una fotografía del estado encontrado: no acredita implementación, no sustituye las instrucciones del docente y no convierte las mejoras sugeridas en requisitos aprobados.

## Documentos revisados

- [Avance del informe](informe-académico/avances-informe.docx).
- [Plantilla del informe final](informe-académico/Plantilla_Informe_Final.docx).
- [Sílabo SIST1402A](contenidos-del-curso/SIST.1402A.WV.pdf).
- Las cinco presentaciones disponibles en `contenidos-del-curso/`, correspondientes a las sesiones 1 a 5.

Se revisó el texto de los documentos y las imágenes incrustadas del avance. No se realizó una comprobación de la maquetación completa del DOCX en Word. Durante esta revisión no se modificaron los documentos fuente.

## Evaluación general

MotorPlus Gestión es una propuesta adecuada para el curso y viable como prototipo académico. El proceso principal es claro: registrar el ingreso de un vehículo, crear una orden, asignar un mecánico, actualizar estados y consultar el historial.

El caso permite demostrar componentes Angular, API REST, persistencia relacional, autorización, validaciones y reglas de negocio. La exclusión inicial de facturación, inventario, pagos y notificaciones ayuda a mantener un alcance realizable.

La propuesta Angular + Spring Boot + JPA/Hibernate + MySQL está alineada con buena parte de los materiales. Un único backend por capas resulta suficiente para el tamaño del caso. No se identifica una necesidad de microservicios.

**Conclusión de la revisión:** conviene conservar el proyecto. Su orientación es adecuada, pero aún no puede declararse cumplimiento completo del sílabo ni funcionamiento del producto.

## Estado del repositorio al revisar

Se encontraron el avance, la plantilla, el sílabo y las presentaciones. No se encontró código fuente de frontend o backend ni una colección de Postman que permitieran comprobar las afirmaciones de implementación y pruebas del informe.

Esta constatación se limita al repositorio revisado: no implica que no exista trabajo en otros equipos o repositorios.

## Estado por capítulo de la plantilla

| Capítulo | Estado encontrado | Qué falta |
|---|---|---|
| 1. Planteamiento del problema | Desarrollado: problema, contexto ficticio, usuarios, objetivo, alcance y justificación. | Definir criterios medibles de éxito y cómo se comprobarán. |
| 2. Propuesta inicial de interfaz y UX | Desarrollado en buena parte: componentes, servicios, flujo, formularios y criterios UX. Hay cuatro wireframes y un mapa de navegación incrustados. | Completar el detalle de orden, las acciones por rol y la coherencia entre pantallas y alcance. Los bocetos no acreditan un prototipo Angular ejecutable. |
| 3. Requerimientos y restricciones | Conserva las instrucciones y el marcador de la plantilla; no está desarrollado. | Historias con al menos dos criterios Dado–Cuando–Entonces por historia, RF, RNF y restricciones verificables. |
| 4. Arquitectura y alternativas | Incluye capas, modelo resumido, comparación de backend y persistencia, comunicación, herramientas y riesgos. | Diagrama de arquitectura como imagen, alternativas completas según el sílabo, versiones concretas y plan de despliegue. |
| 5. Desarrollo backend | Diseño detallado de paquetes, reglas, permisos, endpoints, persistencia y pruebas esperadas. | Código ejecutable, colección de pruebas, resultados reales, capturas y enlace al repositorio. |
| 6. Integración con Angular | Sin desarrollar; conserva la guía de la plantilla. | Consumo real de API, manejo de estados, pruebas completas, incidencias y capturas. |
| 7. Validación y documentación | Sin desarrollar; conserva la guía de la plantilla. | Revisión de calidad, documentación técnica, matriz de cumplimiento y pendientes. |
| 8. Despliegue y conclusiones | Sin desarrollar; conserva la guía de la plantilla. | Entorno desplegado, manual, pruebas finales, matriz final, conclusiones, recomendaciones y ODS 9. |

### Distinción entre diseño y evidencia

El capítulo 5 utiliza expresiones como “lógica de negocio implementada”, “se creó una colección” y “cada endpoint se probó”. No hay artefactos verificables de esas acciones en el repositorio revisado. Los casos P01–P22 describen resultados esperados y conservan marcadores de captura; las figuras de Postman también están pendientes.

Hasta disponer de evidencia, se recomienda redactar esos apartados como diseño propuesto y plan de pruebas. Después de ejecutar el sistema, registrar resultado obtenido, fecha, evidencia e incidencias. No afirmar que una prueba pasó por tener definido su resultado esperado.

### Presentación del informe

- Completar autores de portada, código del integrante que falta y nombre del líder en el acta.
- Retirar los marcadores “[Desarrolle aquí…]” cuando cada capítulo esté terminado.
- Limpiar instrucciones y ejemplos de la plantilla en la versión final, conservando la estructura requerida.
- Insertar el diagrama de arquitectura como imagen: actualmente aparece representado mediante texto.
- Mantener capturas y diagramas dentro del DOCX, como pide la plantilla.

## Correspondencia con el sílabo

La siguiente tabla distingue lo contemplado en el diseño de lo efectivamente demostrado.

| Tema o exigencia | Situación inicial | Acción recomendada |
|---|---|---|
| Java, Spring, POO y arquitectura por capas/MVC | Alineado en la propuesta. | Implementar y explicar la separación de responsabilidades en una SPA con API. |
| Angular, componentes, comunicación, servicios, rutas y HTTP | Contemplado en el capítulo 2. | Demostrar su uso con pantallas integradas y filtros mediante parámetros cuando corresponda. |
| JPA, repositorios y relaciones | Contemplado en el diseño. | Implementar el modelo y comprobar integridad y persistencia. |
| Autenticación, autorización y CORS | Contemplado. | Verificar roles, propiedad de órdenes, tokens y configuración por entorno. |
| JPQL y consultas parametrizadas | Hay un ejemplo con `@Query` y parámetro nombrado. | Implementar y verificar consultas; revisar si se requiere evidencia específica de Named Queries. |
| Transacciones y rollback | Se describe `@Transactional`. | Demostrar atomicidad al crear una orden y actualizar el kilometraje. |
| Paginación | No está definida en el contrato. | Incorporar parámetros y respuestas paginadas en listados pertinentes. |
| CRUD, actualización y eliminación | Se prevén altas, consultas y actualizaciones; no eliminación/desactivación. | Definir baja lógica donde tenga sentido y conservar órdenes e historial. |
| Gestión ágil | Se menciona reparto frontend/backend, sin seguimiento concreto. | Crear backlog, responsables, prioridades e incrementos verificables. |
| Documentación y pruebas de API | Existe un plan de casos. | Producir documentación utilizable y resultados de ejecución. |
| Despliegue distribuido y SSL | Pendiente; destino por confirmar. | Definir entorno, base de datos, variables, HTTPS y comprobaciones del despliegue. |
| ODS 9 y sostenibilidad | Pendiente. | Relacionar la digitalización del taller con innovación e infraestructura y justificar decisiones de recursos y mantenimiento. |

### Diferencias entre sílabo y plantilla

1. **SOAP y REST.** El logro de la unidad IV menciona ambos protocolos. La plantilla y MotorPlus se concentran en REST. Se debe contrastar con las instrucciones del docente si el proyecto debe evidenciar SOAP. Si se exige, una consulta acotada de estado o historial podría reutilizar los servicios existentes. Esta extensión no está aprobada ni incorporada al alcance.
2. **Alternativas.** El anexo del sílabo pide al menos tres alternativas de solución, con matriz, criterios, ventajas, limitaciones, riesgos, costos relativos, herramientas, compatibilidad y viabilidad. El avance compara tres opciones de backend y dos de persistencia. Para evitar ambigüedad, se recomienda presentar tres configuraciones completas dentro del stack del curso y justificar la elección con los mismos criterios.
3. **Estructura y calendario.** La plantilla utiliza ocho capítulos y avances en semanas 2, 4 y 7, con entrega final en semana 8. El anexo del sílabo organiza capítulos y entregas de otra forma: incluye entrega de requerimientos y alternativas en semana 5, y consolidación posterior en semana 7. El sistema de evaluación fija T1 en semana 5 (30 %), T2 en semana 7 (30 %) y evaluación final en semana 8 (40 %). Se recomienda mantener los ocho capítulos de la plantilla, crear una correspondencia de contenidos y verificar las fechas efectivas en las instrucciones del docente.

No debe asumirse que toda tecnología mencionada como contenido —JSP, OAuth2 o cada servidor de aplicaciones— deba agregarse al producto. Hay que distinguir contenidos de aprendizaje de evidencias obligatorias del proyecto final. La presentación de la sesión 4 indica que no hace falta complicar el acceso a datos con EntityManager si JpaRepository resuelve el caso.

## Observaciones de diseño y mejoras propuestas

### Requerimientos y alcance

- **Administración de cuentas:** el administrador aparece como gestor de usuarios, pero no hay pantallas ni endpoints. Decidir si se implementará una gestión mínima o si el prototipo utilizará cuentas precargadas, ajustando el informe.
- **Disponibilidad del mecánico:** se menciona que podría dejar de estar disponible, pero solo se define la condición de activo. Precisar si puede atender varias órdenes y qué significa disponibilidad.
- **Estados y permisos:** formalizar quién puede ejecutar cada transición y acceder a cada recurso, incluso mediante llamadas directas a la API. El mecánico solo debe operar sobre órdenes asignadas.
- **Baja de registros:** determinar qué entidades se desactivan y qué ocurre con sus relaciones. Evitar que una eliminación destruya el historial.
- **Tiempo real:** concretar la actualización del panel. Una actualización periódica y tras cada operación podría ser suficiente; no se ha aprobado una frecuencia.
- **Objetivos medibles:** definir tareas, condiciones y umbrales de éxito. Medir búsqueda de historial y registro de orden con datos de prueba. Las cifras ficticias del contexto no son una línea base observada y no justifican afirmar mejoras reales del taller.

### Datos e integridad

- Completar un modelo entidad-relación con cardinalidades, nulabilidad, unicidad y tipos de datos.
- Asegurar la generación única del código de orden ante solicitudes concurrentes.
- Evitar que dos usuarios sobrescriban cambios de estado sin detectar conflictos.
- Comprobar de forma atómica la creación de orden y actualización del kilometraje.
- Definir paginación, filtros y ordenamiento estable, especialmente en el historial.
- Concretar un mecanismo reproducible de creación/evolución de esquema y datos ficticios. El cambio de `ddl-auto=update` a `validate` requiere que el esquema ya exista.

### API y seguridad

- Completar contratos con esquemas de entrada/salida, validaciones, permisos y errores coherentes.
- Unificar la entrega por un usuario sin permiso como respuesta 403; no tratarla como un conflicto de negocio 409.
- Definir expiración, almacenamiento y cierre de sesión de JWT, así como el comportamiento ante usuarios desactivados.
- Describir BCrypt como hash de contraseñas, no cifrado reversible.
- Recordar que los guards Angular solo mejoran la navegación: la autorización se aplica también en el backend.
- Verificar que el formato uniforme de errores cubra autenticación y autorización, además de las excepciones de controladores.
- Revisar afirmaciones técnicas demasiado absolutas: JPA no evita toda inyección por sí solo y cambiar de motor puede requerir ajustes de esquema, consultas y configuración.

### Interfaz

- Añadir el diseño de detalle de orden, con acciones y observaciones por rol.
- Definir cómo se consultarán las órdenes entregadas: el tablero muestra tres columnas operativas, mientras el flujo tiene cuatro estados.
- Resolver “recordar sesión” y “¿Olvidó su contraseña?” del wireframe de login: definir su comportamiento o retirarlos del prototipo inicial.
- Mantener consistencia entre guardar una orden y su destino de navegación: el texto retorna al panel, mientras el mapa conduce al detalle.
- Comprobar estados de carga, listas vacías, errores y uso en tabletas, además de las pantallas con datos correctos.

### Tecnología y despliegue

- Elegir versiones concretas y compatibles de Java, Spring Boot, Angular, Node.js y MySQL al iniciar la implementación. “Angular 17 o superior” y “Bootstrap o Angular Material” siguen siendo decisiones abiertas.
- Priorizar Bootstrap si se busca una correspondencia directa con el logro de la unidad I; documentar la decisión final.
- Concretar el destino de despliegue con anticipación. Verificar sus límites y costos en el momento de elegirlo; no asumir que una capa gratuita cubrirá todo.
- Preparar configuración por entorno, conexión a base de datos, CORS, HTTPS e instrucciones reproducibles.

## Viabilidad con OpenAI Codex

La viabilidad técnica se considera alta para un prototipo académico con el alcance delimitado. Codex puede apoyar la implementación de frontend y backend, pruebas, documentación y preparación de despliegue. Sus capacidades de inspeccionar, editar y ejecutar herramientas del repositorio están descritas en la [guía oficial de Codex CLI](https://learn.chatgpt.com/docs/codex/cli).

La estimación no garantiza plazos: depende del tiempo restante, la experiencia del equipo, las decisiones pendientes y el entorno disponible. El equipo debe validar las reglas del negocio, revisar los resultados y poder explicar el producto durante la exposición. La autorización académica para usar IA debe verificarse en las reglas del curso; no se deduce de la viabilidad técnica.

## Orden recomendado para continuar

1. **Cerrar los requerimientos del flujo principal:** capítulo 3, matriz de permisos, criterios de éxito y decisiones pendientes que bloqueen implementación.
2. **Fijar la base técnica:** versiones, esquema de datos, contrato de API y estructura del repositorio.
3. **Construir un incremento completo:** login, cliente/vehículo, nueva orden, cambio de estado e historial, con persistencia real.
4. **Completar el alcance:** búsquedas, edición/desactivación pertinente, roles, observaciones y paginación.
5. **Verificar y documentar:** pruebas de negocio, seguridad, integración, concurrencia y rollback; colección API y evidencias reales.
6. **Desplegar antes del cierre:** verificar desde el entorno final y completar manual, matrices, conclusiones y ODS 9.

El paso inmediato recomendado es desarrollar el capítulo 3 y registrar las decisiones de alcance. No es necesario ampliar el proyecto para que sea valioso: primero debe funcionar y poder demostrarse el proceso central.

## Cómo mantener este diagnóstico

Conservar los hallazgos anteriores como estado inicial. Cuando se resuelva un punto, registrar su fecha y referencia al requisito, código, prueba o evidencia correspondiente, o crear un documento de seguimiento separado. No reemplazar retrospectivamente lo encontrado por afirmaciones de trabajo ya terminado.
