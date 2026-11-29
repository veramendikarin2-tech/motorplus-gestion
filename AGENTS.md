# Instrucciones para trabajar en MotorPlus Gestión

## Contexto y objetivo

MotorPlus Gestión es un proyecto académico del curso Soluciones Web y Aplicaciones Distribuidas. Su objetivo es centralizar las órdenes de servicio y el historial de vehículos de un taller mecánico ficticio.

Trabaja y documenta en español. Mantén el alcance realizable en las ocho semanas previstas por el curso. Las instrucciones explícitas del usuario prevalecen sobre estas pautas.

## Fuentes del proyecto

- Avance: `docs/informe-académico/avances-informe.docx`.
- Plantilla: `docs/informe-académico/Plantilla_Informe_Final.docx`.
- Sílabo: `docs/contenidos-del-curso/SIST.1402A.WV.pdf`.
- Presentaciones: `docs/contenidos-del-curso/`.
- Diagnóstico inicial: `docs/diagnostico-inicial.md`.

Consulta las secciones pertinentes antes de cambiar requisitos, arquitectura o entregables. El diagnóstico es una revisión fechada, no una especificación aprobada ni una prueba de implementación.

La plantilla y el sílabo difieren en capítulos y cronograma. Conserva la estructura de la plantilla y documenta su correspondencia con el sílabo; no inventes qué indicación tiene prioridad. Las fechas efectivas y la necesidad de SOAP deben contrastarse con las indicaciones del docente cuando estén disponibles. Avanza en las tareas independientes de esas aclaraciones.

## Alcance inicial

- Autenticación y autorización para recepcionista, mecánico y administrador.
- Registro, consulta y actualización de clientes y vehículos.
- Creación de órdenes con vehículo, servicio, mecánico, kilometraje, costo estimado y fecha estimada de entrega.
- Seguimiento: `PENDIENTE → EN_REPARACION → LISTO_PARA_ENTREGA → ENTREGADO`.
- Observaciones e historial de servicios por vehículo.

Quedan fuera inicialmente la facturación electrónica, inventario, pagos en línea, aplicación móvil nativa, portal de clientes y notificaciones automáticas. No amplíes el alcance sin una necesidad concreta y una decisión documentada. La administración de cuentas está mencionada en el informe, pero todavía requiere definir su alcance y contrato.

## Orden de trabajo

1. Definir historias de usuario, al menos dos criterios de aceptación por historia, requisitos funcionales y no funcionales, restricciones y permisos.
2. Resolver las reglas ambiguas que afecten a la tarea e identificar supuestos pendientes.
3. Fijar versiones compatibles, modelo de datos y contrato de API antes de desarrollar las partes dependientes.
4. Construir incrementos completos: interfaz, API, persistencia y validación del comportamiento.
5. Priorizar el flujo login → cliente/vehículo → nueva orden → cambios de estado → historial.
6. Registrar resultados de pruebas, incidencias y evidencias conforme se obtienen.
7. Preparar y verificar el despliegue con anticipación; cerrar después la documentación final.

Cada tarea debe tener un resultado revisable y criterios claros de terminación. Mantén una relación entre requisito, implementación, prueba y evidencia. No es necesario completar todo el informe antes de realizar un incremento que ya tenga requisitos suficientes.

## Arquitectura y convenciones técnicas

La propuesta actual utiliza Angular y TypeScript en el frontend, Java con Spring Boot en el backend y MySQL con JPA/Hibernate para persistencia. Confirma las versiones al iniciar la implementación; las versiones mencionadas en el avance no son una selección definitiva.

- Mantén un único backend organizado en `Controller → Service → Repository`, con entidades y DTO separados.
- Coloca las reglas de negocio y los límites transaccionales en servicios; evita SQL y reglas de negocio en controladores.
- En Angular, separa componentes, servicios HTTP, formularios, rutas y manejo de autenticación.
- Aplica autorización en el backend, incluida la propiedad de las órdenes del mecánico. Los guards del frontend no sustituyen ese control.
- Valida entradas en cliente y servidor; define respuestas HTTP y un formato de errores coherentes.
- Protege la integridad con restricciones de base de datos y transacciones. Considera duplicados, generación de códigos y actualizaciones concurrentes.
- Usa consultas parametrizadas, DTO de salida y hashes de contraseñas; no expongas contraseñas ni secretos.
- Configura credenciales y parámetros por entorno. No subas secretos al repositorio y utiliza datos ficticios.
- Define paginación, filtros y ordenamiento donde correspondan, así como la política de desactivación para conservar el historial.
- Mantén la solución sencilla; no introduzcas microservicios ni infraestructura adicional sin justificación.

## Verificación y evidencias

Antes de declarar una tarea terminada, ejecuta las comprobaciones disponibles y pertinentes. Una vez que exista código, documenta en el README los comandos reales de instalación, ejecución, compilación y pruebas. No inventes comandos ni resultados.

Prioriza pruebas significativas de estados, permisos, acceso a órdenes ajenas, kilometraje, duplicados, transacciones e integración del flujo principal. Incluye casos de error y comprueba persistencia. Para cambios solo documentales, verifica contenido, enlaces locales y coherencia sin crear pruebas artificiales.

Distingue siempre entre **propuesto**, **implementado**, **probado** y **desplegado**. Una tabla de resultados esperados o un fragmento de ejemplo no constituye evidencia de ejecución. Las capturas deben corresponder al sistema real; los diagramas y wireframes deben identificarse como tales.

## Documentación y cuidado del repositorio

- No modifiques los DOCX fuente salvo que la tarea lo solicite. Conserva sus imágenes y formato cuando se autorice editarlos.
- Mantén los documentos nuevos de apoyo en `docs/`, con nombres descriptivos y fecha cuando documenten una revisión.
- No presentes como aprobadas las recomendaciones pendientes de decisión.
- En el informe final, reemplaza los marcadores con evidencias reales y elimina las instrucciones de ejemplo que ya no correspondan.
- Conserva los cambios del usuario, incluidos archivos sin seguimiento; no los borres ni reviertas por considerarlos ajenos a la tarea.
- No hagas commits, publiques ni despliegues salvo que esté autorizado por la tarea o por instrucciones previas aplicables.
- Al informar un cambio, indica qué se hizo, cómo se comprobó y qué limitaciones o decisiones pendientes afectan al resultado.
