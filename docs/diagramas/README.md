# Diagramas de MotorPlus Gestión

Estas figuras describen el diseño propuesto de `informe-final.docx`. No acreditan implementación, ejecución de pruebas ni despliegue real. Las seis figuras ya están incrustadas en `../informe-académico/informe-final.docx`, con numeración y notas explicativas. Las fuentes `.mmd` son editables; los SVG sirven para conservar calidad y los PNG para incrustar imágenes compatibles en Word.

## Selección y ubicación

| Fuente | Ubicación | Qué sustenta |
|---|---|---|
| [01-contexto.mmd](01-contexto.mmd) | Capítulo 1, usuarios y alcance | Límite del sistema, actores y funciones de cada rol. Es un diagrama de contexto simplificado, no un diagrama UML formal de casos de uso. |
| [02-estados-orden.mmd](02-estados-orden.mmd) | Capítulo 3, reglas de negocio | Transiciones, responsables, restricciones y estado final. |
| [03-modelo-datos.mmd](03-modelo-datos.mmd) | Capítulo 4.1, modelo de datos | Entidades, claves y cardinalidades. |
| [04-arquitectura.mmd](04-arquitectura.mmd) | Capítulo 4.1, arquitectura | Separación Angular/API/datos, seguridad y acceso a persistencia. Reemplaza el dibujo anterior para evitar duplicación. |
| [05-secuencia-crear-orden.mmd](05-secuencia-crear-orden.mmd) | Capítulo 4.3, comunicación | Petición, validaciones, transacción, respuesta y rollback. |
| [06-despliegue.mmd](06-despliegue.mmd) | Capítulo 8.1, despliegue propuesto | Servicios, protocolos, frontera pública/privada y configuración. |

Se conservan los wireframes y el mapa de navegación del avance. No se añaden gráficos de porcentajes de cumplimiento, tiempos o ahorro: todavía no hay mediciones que los respalden.

## Interpretación del modelo de datos

El ER muestra atributos principales, no un esquema físico exhaustivo. `PK` es clave primaria, `FK` clave foránea y `UK` restricción de unicidad. Cada orden referencia un vehículo, un tipo de servicio y un usuario con rol de mecánico; cada observación referencia una orden y un autor. Los extremos opcionales permiten cero o más elementos hijos.

La condición de rol MECANICO, la existencia de como máximo una orden abierta por vehículo, las restricciones de baja y los permisos por recurso se definen en reglas de negocio: las cardinalidades generales no las expresan por sí solas. Teléfono, correo, marca, modelo y otros datos ya descritos en el informe se omiten en la figura para mejorar su lectura.

## Reproducción

Generado y validado con Mermaid CLI 12.2.0. La generación utiliza `mermaid-config.json`. Los ejemplos presuponen que `mmdc` está instalado y tiene un navegador Chromium disponible:

```bash
mmdc -i docs/diagramas/02-estados-orden.mmd -o docs/diagramas/02-estados-orden.svg -c docs/diagramas/mermaid-config.json -b white
mmdc -i docs/diagramas/02-estados-orden.mmd -o docs/diagramas/02-estados-orden.png -c docs/diagramas/mermaid-config.json -b white -s 2
```

Repetir para las otras fuentes. La ruta del navegador y los argumentos de Puppeteer dependen del entorno; si se necesita un archivo de configuración propio, se pasa mediante `-p`. No incorporar al proyecto rutas absolutas del equipo ni secretos.

Al cambiar el modelo, regenerar SVG/PNG y actualizar las imágenes incrustadas del DOCX. Word contiene copias de las imágenes y no se actualiza automáticamente al modificar una fuente Mermaid.

## Imágenes a incorporar cuando exista el sistema

- Detalle de orden con acciones disponibles para cada rol.
- Login, panel y formularios funcionando con datos ficticios provenientes de la API.
- Pruebas de API con respuestas 201, 400, 401, 403 y 409.
- Evidencia de rechazo de acceso a una orden ajena y de conflicto de versiones.
- Flujo de entrega e historial persistido.
- Aplicación desplegada por HTTPS, revisión evaluada y resultados de validación.

Estas capturas se obtienen del sistema ejecutado. Los diagramas de diseño no las sustituyen. Un diagrama de actividad del proceso o un wireframe de detalle podrían añadirse después si aclaran decisiones; no hace falta repetir con otra notación los mismos estados.

## Referencias de la herramienta

- [Sintaxis oficial de Mermaid](https://mermaid.js.org/intro/syntax-reference).
- [Diagramas entidad-relación](https://mermaid.js.org/syntax/entityRelationshipDiagram.html).
- [Estados](https://mermaid.js.org/syntax/stateDiagram).
- [Secuencias](https://mermaid.js.org/syntax/sequenceDiagram.html).
- [Mermaid CLI: exportación a SVG, PNG y PDF](https://github.com/mermaid-js/mermaid-cli).
