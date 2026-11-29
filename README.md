# MotorPlus Gestión

Aplicación académica para gestionar clientes, vehículos, órdenes de servicio e historial de un taller mecánico. Implementa el MVP descrito en el informe técnico entregado (SOLUCIONES_T2.docx).

## Funciones

- Sesiones JWT de 30 minutos, conservadas en memoria; roles recepcionista, mecánico y administrador.
- Registro, búsqueda, edición y desactivación de clientes y vehículos, sin borrar el historial.
- Órdenes con vehículo, servicio, mecánico, kilometraje, descripción, fecha de entrega y costo estimado.
- Estados: pendiente → en reparación → listo para entrega → entregado.
- Observaciones con autor y fecha; las órdenes entregadas son de solo lectura.
- Mecánicos limitados en servidor a sus órdenes, vehículos e historial. Los datos de contacto del cliente se ocultan en sus respuestas.
- Listados paginados, filtros y búsqueda; tablero y vista de lista.
- Una sola orden abierta por vehículo; kilometraje no decreciente; transacciones y control de versiones.

No incluye pagos, facturación, inventario, notificaciones, recuperación automática de contraseña ni gestión de cuentas desde la interfaz. SOAP sigue sujeto a la indicación docente. Versión publicada: frontend en https://motorplus-gestion.netlify.app/login y API en https://motorplus-gestion.onrender.com (Render, plan gratuito: la primera solicitud tras un periodo de inactividad puede demorar).

## Tecnologías y estructura

Java 21, Spring Boot 3.5.16, Spring Security, JPA/Hibernate, Flyway, MySQL 8.4, Angular 21.2.26, TypeScript 5.9.3 y Bootstrap 5.3.8. Maven Wrapper fija Maven 3.9.11; `frontend/package-lock.json` fija las dependencias de Node.

```text
backend/        API, entidades, servicios, migraciones y pruebas de integración
frontend/       Angular y pruebas de navegador con Playwright
compose.yaml    Entorno con MySQL, API y proxy/frontend Nginx
scripts/        Utilidades de verificación
```

## Arranque local de demostración

Requisitos: JDK 21 (incluido `javac`), Node.js 22.12 o superior dentro de la rama 22 y npm. Se necesita acceso a Internet la primera vez para descargar dependencias. Asegúrate de que `JAVA_HOME` apunte al JDK 21 si tienes varias versiones instaladas.

En una terminal:

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=demo
```

En otra terminal:

```bash
cd frontend
npm ci
npm start
```

Abrir **http://localhost:4200**. La API escucha en `http://localhost:8080/api`; Angular reenvía `/api` al backend con su proxy de desarrollo. Ambos servicios deben estar activos.

El perfil `demo` utiliza **H2 persistente en archivo**, en `backend/.data/` cuando se inicia desde `backend/`. Permite probar la aplicación sin instalar MySQL; no sustituye la verificación final con MySQL. No habilita una consola H2 pública. El perfil habitual, sin `demo`, utiliza MySQL y exige configurar `JWT_SECRET`.

### Cuentas ficticias de demostración

| Usuario | Rol |
|---|---|
| `recepcion01` | Recepcionista |
| `mecanico01` a `mecanico04` | Mecánico |
| `admin01` | Administrador |

En el perfil `demo`, la contraseña inicial común es **`MotorPlus2026!`**. Puede sustituirse con `DEMO_PASSWORD` antes de crear la base. En la versión publicada (Netlify y Render) las cuentas usan otra contraseña, indicada en el informe (sección 8.3). Los datos se precargan solo si no existen usuarios; cambiar la variable después no modifica las cuentas ya guardadas.

Por diseño, recargar la página exige iniciar sesión otra vez. Cerrar sesión elimina el token del cliente; el token emitido vence a los 30 minutos y la API comprueba en cada petición que el usuario siga activo. En `demo`, si no se define `JWT_SECRET`, la clave se genera al arrancar y cambia tras cada reinicio.

## Ejecución con MySQL

Opción reproducible con Docker y Docker Compose:

1. Copiar `.env.example` a `.env`.
2. Completar `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `JWT_SECRET` y `DEMO_PASSWORD`. Generar los tres primeros de forma independiente, por ejemplo con `openssl rand -hex 32`. La contraseña de demostración debe tener al menos 12 caracteres.
3. Mantener `SEED_ENABLED=true` para precargar la base académica vacía. Desactivarlo después si no se desea precarga en futuros entornos.
4. Ejecutar desde la raíz:

```bash
docker compose up --build
```

Abrir **http://localhost:8088**. Nginx sirve Angular y reenvía `/api` a Spring. La API y MySQL no publican puertos al host; MySQL queda en una red privada y los datos se conservan en un volumen.

El arranque con Docker Compose no se verificó en este equipo, donde no se dispone de Docker. El entorno publicado usa MySQL en Railway (ver capítulo 8 del informe). Compose solo ofrece acceso HTTP local y, para otro despliegue, `FRONTEND_ORIGIN` debe coincidir con el origen externo. No usar las cuentas de demostración con datos reales.

Para MySQL ya instalado, crear una base y un usuario de aplicación, y definir `DB_URL`, `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `FRONTEND_ORIGIN`, `SEED_ENABLED` y `DEMO_PASSWORD` en el entorno antes de iniciar el backend. Las variables de `.env` las carga Compose; Maven/Java no las importan automáticamente. Flyway aplica el esquema y Hibernate lo valida, sin `ddl-auto=update`.

## Pruebas

Backend (base H2 de pruebas independiente de la demostración):

```bash
cd backend
./mvnw test
./mvnw package
```

Incluye autenticación, CORS, permisos cruzados, validaciones, estados, observaciones, bajas lógicas, filtros, carreras de creación/actualización y rollback. Las pruebas limpian **toda la base configurada para pruebas**. Para ejecutarlas sobre MySQL, usar únicamente una base exclusiva con `TEST_DB_URL`, `TEST_DB_USER` y `TEST_DB_PASSWORD`. Nunca apuntar esas variables a una base de uso real.

Compilación de Angular:

```bash
cd frontend
npm run build
```

Pruebas de navegador, con backend y frontend ya iniciados en modo demo:

```bash
cd frontend
npx playwright install chromium
npm run test:e2e
```

Se puede definir `CHROMIUM_PATH` si ya se dispone de un ejecutable compatible, `BASE_URL` para cambiar la URL y `DEMO_PASSWORD` si se personalizó la contraseña. Las pruebas crean datos ficticios propios, recorren la atención y guardan capturas en `docs/evidencias/`. Algunos escenarios interceptan respuestas para verificar la recuperación de errores de la interfaz; están identificados como simulados en el registro de evidencias.

La configuración de GitHub Actions ejecuta backend con MySQL 8.4 y compila Angular. La última ejecución en `main` (commit a38f3b0) terminó correctamente (informe, Figura 23).

## API y documentación

- Contrato OpenAPI: `backend/src/main/resources/static/api/openapi.yaml`; la API lo sirve en `/api/openapi.yaml`.
- Pruebas con Postman (casos P01–P31): descritas y con sus capturas en el informe (secciones 5.4, 5.7 y 8.1).

Los campos de ordenamiento están limitados por recurso y las páginas admiten de 1 a 100 registros. Una versión desactualizada o conflicto de negocio devuelve 409; un recurso ajeno o una acción no autorizada, 403. La API genera códigos a partir del identificador; puede haber huecos y no representan numeración fiscal.

El informe integra las capturas del prototipo y del despliegue. Siguen pendientes las mediciones de rendimiento y de tiempos de atención, y la repetición completa de las pruebas funcionales sobre MySQL (limitaciones declaradas en el informe).

## Compatibilidad consultada

- [Requisitos de Spring Boot 3.5](https://docs.spring.io/spring-boot/3.5/system-requirements.html).
- [Compatibilidad de Angular](https://angular.dev/reference/versions).
