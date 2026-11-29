# Estado de implementación de MotorPlus Gestión

Fecha: 24 de noviembre de 2026.

La aplicación implementa el MVP descrito en [informe-final.docx](informe-académico/informe-final.docx). Este registro distingue el código disponible, las verificaciones locales realizadas y los puntos que requieren otro entorno o validación académica. Actualización documental posterior: el DOCX ya incorpora las ocho capturas locales y el resumen de resultados, conservando explícitos los pendientes de MySQL y HTTPS.

## Código disponible

| Área | Implementación |
|---|---|
| Frontend | Angular con componentes independientes, formularios reactivos, rutas protegidas, servicios HTTP e interceptor. Interfaz adaptable, tablero/lista, búsqueda, filtros, paginación y estados de carga/error. |
| Backend | Spring Boot con controladores, servicios, repositorios, entidades encapsuladas y DTO. Validación, errores JSON y autorización en servidor. |
| Sesión | JWT HS256 de 30 minutos, token solo en memoria del navegador, contraseña con hash BCrypt y verificación del usuario activo por petición. |
| Datos | Migración Flyway, claves únicas y foráneas, índices, bajas lógicas y validación del esquema al iniciar. |
| Integridad | Bloqueo del vehículo para crear órdenes, transacción conjunta de orden/kilometraje, código derivado del id y bloqueo optimista por versión. |
| Ejecución | Perfil `demo` con H2 en archivo y datos ficticios; perfil habitual MySQL. Dockerfiles y Compose con MySQL 8.4, Spring y Nginx. |
| Documentación | README, contrato OpenAPI, colección Postman, pruebas de API/navegador y capturas. |

## Requerimientos funcionales

| ID | Función | Estado y comprobación |
|---|---|---|
| RF01 | Sesión y roles | Implementado. Pruebas de credenciales, token ausente/inválido/vencido, usuario inactivo, CORS y sesión en memoria. |
| RF02 | Clientes | Implementado. Alta y edición, búsqueda, duplicados y desactivación. Alta recorrida desde Angular. |
| RF03 | Vehículos | Implementado. Alta y edición, placa normalizada/única, asociación a cliente y kilometraje. Alta recorrida desde Angular. |
| RF04 | Crear orden | Implementado. Creación con persistencia, reglas de fecha/kilometraje/mecánico y atomicidad; rechazo de segunda orden abierta. |
| RF05 | Consulta por asignación | Implementado. Filtros y paginación; el mecánico no recibe órdenes/vehículos ajenos ni contactos del cliente. |
| RF06 | Estados y entrega | Implementado. Transiciones, permisos, fecha de entrega y versión. Flujo completo recorrido con recepcionista y mecánico. |
| RF07 | Historial | Implementado. Consulta paginada y orden estable por fecha e id; conservación tras baja lógica. |
| RF08 | Observaciones | Implementado. Autor/fecha del servidor, validación de texto, propiedad y bloqueo tras entrega. |
| RF09 | Desactivación | Implementado. Rechazo con relaciones activas; operación idempotente y sin borrado de historial. |
| RF10 | Catálogos | Implementado. Servicios y mecánicos activos para selección. |

Estas verificaciones cubren escenarios representativos de las historias. No equivalen a afirmar que todos los casos P01–P31 hayan sido ejecutados individualmente mediante Postman ni que los requisitos estén validados en producción.

## Comprobaciones locales

- Backend: **16 pruebas de integración aprobadas**, sin fallos ni omisiones, sobre H2 en memoria con modo MySQL. Se prueban dos solicitudes concurrentes de creación, dos cambios de estado concurrentes y rollback controlado antes del commit exterior.
- Empaquetado: JAR ejecutable generado mediante Maven y comprobación adicional con Maven Wrapper 3.9.11.
- Frontend: compilación de producción aprobada con Angular CLI.
- Navegador: **tres pruebas de extremo a extremo aprobadas** en Chromium, contra la API local con H2 persistente. Incluyen alta de cliente/vehículo, orden, cambio de rol, observación, entrega, historial, navegación a 360 px y sesión en memoria.
- HTTP real: comprobaciones y respuestas sin tokens disponibles en [api-http-results.json](evidencias/api-http-results.json).
- Imágenes y detalle de su procedencia: [registro de evidencias](evidencias/README.md).

Los escenarios de recuperación de errores de la interfaz utilizan respuestas interceptadas 409 y 401; no se presentan como fallos reales del servidor. Los permisos, conflictos y validaciones del backend se comprueban por separado con integración y solicitudes HTTP reales.

## Estado de requisitos no funcionales

| Requisito | Estado |
|---|---|
| RNF01 Seguridad | Controles básicos implementados y casos negativos locales aprobados. HTTPS público y revisión del entorno final pendientes. |
| RNF02 Rendimiento | Pendiente el ensayo especificado de seis usuarios, cinco minutos, volumen de datos y percentil 95. No se atribuyen cifras de rendimiento a esta entrega. |
| RNF03 Usabilidad | Diseño adaptable y recorrido automatizado a 360 px comprobados. Pendientes las tareas cronometradas con usuarios y la revisión completa de accesibilidad. |
| RNF04 Interoperabilidad | API JSON, OpenAPI y colección disponibles; REST comprobado localmente. SOAP condicionado a la indicación docente. |
| RNF05 Mantenibilidad | Capas, DTO, versiones fijadas, formato uniforme y pruebas disponibles. Instalación desde otro equipo pendiente de validación independiente. |
| RNF06 Integridad | Casos transaccionales y concurrentes aprobados en H2; repetir en MySQL. |
| RNF07 Escalabilidad | Paginación limitada a 100, filtros antes de paginar e índices implementados. No se han validado escalas productivas. |
| RNF08 Sostenibilidad | Arquitectura acotada y refresco de panel solo cuando la vista es visible. Sin mediciones ambientales ni energéticas. |

## Decisiones concretadas

- Java 21 y Spring Boot 3.5.16; Angular 21.2.26 compatible con Node 22.22.1 disponible.
- Bootstrap 5.3.8, con estilos propios y sin recursos externos necesarios para la interfaz.
- Cuentas precargadas para demostración. Se mantiene fuera del MVP su administración desde la interfaz.
- Sin recuperación automática de contraseña, refresh token ni persistencia del token en almacenamiento web.
- El administrador y recepción gestionan clientes/vehículos y entregan órdenes. El mecánico opera únicamente sobre órdenes propias.
- Un mecánico puede tener varias órdenes; un vehículo, solo una orden abierta. No se implementa agenda de capacidad.
- Kilometraje entero no negativo, fecha de negocio en America/Lima e instantes devueltos en UTC.
- `soloActivas=true` es un filtro adicional documentado para el tablero; las entregadas se consultan desde el filtro o historial.
- Los selectores permiten buscar por placa o nombre/documento para encontrar registros; las búsquedas de selección devuelven hasta 100 coincidencias y deben afinarse cuando sea necesario.
- Al guardar se abre el detalle de la orden; ante 409 por versión se recarga la orden y se informa del conflicto.

## Pendientes antes de declarar una entrega final desplegada

1. Ejecutar Compose y repetir migraciones, concurrencia, rollback y recorrido sobre MySQL 8.4. Docker no está disponible en el equipo de esta revisión. La configuración de CI permite realizar esa comprobación cuando se publique el repositorio; aún no se ha ejecutado en GitHub.
2. Seleccionar entorno, dominio y presupuesto; configurar HTTPS y verificar acceso externo, secretos, respaldo y restauración. No existe despliegue público acreditado.
3. Completar las mediciones de rendimiento/usabilidad previstas y los controles finales de accesibilidad.
4. Ejecutar y conservar resultados de la colección Postman si se requiere esa herramienta como evidencia específica.
5. Completar en el DOCX las evidencias específicas aún pendientes de Postman, MySQL y despliegue HTTPS, además de los enlaces públicos. Las ocho capturas locales y los resultados disponibles ya están incorporados; revisar su vigencia si cambia el código.
6. Confirmar con el docente calendario y necesidad de SOAP. No se agrega un servicio SOAP sin resolver esa exigencia.

Las instrucciones de ejecución y las cuentas de demostración están en [README.md](../README.md). El seguimiento original de evidencias se conserva en [pendientes-evidencias-informe.md](pendientes-evidencias-informe.md).
