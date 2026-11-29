# Evidencias de desarrollo y comprobación local

Fecha: 24 de noviembre de 2026.

Entorno comprobado: Java 21.0.13.1, Node.js 22.22.1, Spring Boot 3.5.16, Angular 21.2.26, Playwright 1.58.2 y Chromium disponible en el equipo. Las pruebas de integración utilizan H2 en memoria; la demostración y el navegador, H2 persistente en archivo. No son evidencias de MySQL ni de un despliegue por HTTPS.

## Capturas

| Archivo | Qué muestra | Procedencia |
|---|---|---|
| [E01-login.png](E01-login.png) | Acceso a la aplicación. | Angular ejecutándose localmente. |
| [E02-panel-recepcion.png](E02-panel-recepcion.png) | Panel con estados y órdenes del taller. | Datos ficticios consultados desde la API; sesión de recepción. |
| [E03-nueva-orden.png](E03-nueva-orden.png) | Formulario de orden completado. | Cliente y vehículo creados desde la interfaz durante la prueba. |
| [E04-detalle-orden.png](E04-detalle-orden.png) | Confirmación y detalle de orden registrada. | Creación real a través de Angular y Spring. |
| [E05-mecanico-listo.png](E05-mecanico-listo.png) | Orden propia con observación y estado listo. | Sesión independiente de mecánico; no dispone de acción de entrega. |
| [E06-historial-entrega.png](E06-historial-entrega.png) | Historial después de confirmar la entrega. | Consulta real posterior a la escritura en base de datos. |
| [E07-movil-clientes.png](E07-movil-clientes.png) | Vista de clientes a 360 px, con búsqueda sin coincidencias. | Sesión de administración; navegación móvil y anchura de página comprobadas. |
| [E08-error-recuperable.png](E08-error-recuperable.png) | Mensaje 409 y formulario conservado. | **Respuesta simulada por Playwright** para verificar el tratamiento de errores del frontend. No demuestra un conflicto real de la API. |

Las capturas son salidas del navegador durante las pruebas automatizadas. Los datos son ficticios. Los identificadores y fechas concretos dependen de la ejecución. No muestran tokens ni credenciales.

## Resultados

- [backend-test-results.json](backend-test-results.json): resumen de las 16 pruebas JUnit, extraído de los resultados de Maven, sin volcar las peticiones autenticadas.
- [api-http-results.json](api-http-results.json): casos HTTP sobre el servidor local, con estado esperado/obtenido y respuesta sin tokens. El script crea y desactiva sus propios registros ficticios, conservando el historial.
- [frontend-checks.json](frontend-checks.json): registro de compilación y pruebas de navegador, incluyendo qué escenarios simulan respuestas.

Las carreras y el rollback son pruebas de integración de servicios/repositorios/API sobre una base de pruebas, no demostraciones de carga productiva. El rollback se induce mediante una excepción dentro de la transacción exterior antes del commit, después de ejecutar la creación y actualización.

## Reproducción

Desde `backend/`, ejecutar `./mvnw test`. Para navegador, iniciar API con perfil `demo` y Angular, y ejecutar `npm run test:e2e` desde `frontend/`. Las instrucciones completas están en el [README principal](../../README.md).

La comprobación HTTP adicional se ejecuta desde la raíz:

```bash
python3 scripts/smoke-api.py
```

Admite `API_URL` y `DEMO_PASSWORD` mediante variables de entorno. Utilizar solo una base académica con cuentas y datos ficticios. La colección Postman queda disponible, pero no se afirma que se haya ejecutado desde la aplicación Postman.

## Uso en el informe

Las ocho capturas E01–E08 ya están incrustadas en el capítulo 6.5 de informe-final.docx como figuras 11–18, con leyendas, procedencia y relación con requisitos/casos. La figura 18 (E08) se identifica como una respuesta simulada del frontend. El diagrama de despliegue pasó a ser la figura 19. Conservar esta correspondencia al actualizar o añadir imágenes. Los pendientes de HTTPS, MySQL, mediciones y validación con usuarios se detallan en [estado-implementacion.md](../estado-implementacion.md).
