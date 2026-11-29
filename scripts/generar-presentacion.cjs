/** Genera la presentación académica; requiere pptxgenjs 4.0.1.
 * Usar PPTXGENJS_PATH si la biblioteca está instalada fuera del proyecto.
 * Las capturas originales se incrustan sin alterar sus píxeles. Un segundo paso
 * aplica encuadres nativos de PowerPoint mediante a:srcRect.
 */
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const modulePath = process.env.PPTXGENJS_PATH || 'pptxgenjs';
const PptxGenJS = require(modulePath);
const JSZip = require(
  require.resolve('jszip', { paths: [path.dirname(require.resolve(modulePath))] }),
);
const root = path.resolve(__dirname, '..');
const output = path.join(root, 'docs/informe-académico/presentacion-motorplus.pptx');
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE';
pptx.author = 'Equipo MotorPlus · Grupo 10';
pptx.company = 'Proyecto académico · Universidad Privada del Norte';
pptx.subject = 'Soluciones Web y Aplicaciones Distribuidas · Primer prototipo';
pptx.title = 'MotorPlus Gestión · Presentación del proyecto';
pptx.lang = 'es-PE';
pptx.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial', lang: 'es-PE' };
const C = {
  yellow: 'FFD100',
  black: '111111',
  white: 'FFFFFF',
  gray: '5B5B5B',
  pale: 'F4F3EE',
  line: 'D8D6CC',
};
const crops = {};
const notes = [];
let logo;
function rect(slide, x, y, w, h, fill, line = fill, radius = false) {
  slide.addShape(radius ? pptx.ShapeType.roundRect : pptx.ShapeType.rect, {
    x,
    y,
    w,
    h,
    rectRadius: 0.12,
    fill: { color: fill },
    line: { color: line, width: 1 },
  });
}
function text(slide, value, x, y, w, h, size = 26, color = C.black, bold = false, extra = {}) {
  slide.addText(value, {
    x,
    y,
    w,
    h,
    fontFace: 'Arial',
    fontSize: size,
    color,
    bold,
    margin: 0,
    breakLine: false,
    valign: 'top',
    paraSpaceAfterPt: 5,
    ...extra,
  });
}
function line(slide, x1, y1, x2, y2, color = C.black, width = 2, arrow = false) {
  slide.addShape(pptx.ShapeType.line, {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    w: Math.abs(x2 - x1),
    h: Math.abs(y2 - y1),
    flipH: x2 < x1,
    flipV: y2 < y1,
    line: { color, width, ...(arrow ? { endArrowType: 'triangle' } : {}) },
  });
}
function footer(slide, number, dark) {
  line(slide, 0.65, 7.01, 12.68, 7.01, dark ? '424242' : C.line, 0.7);
  text(slide, 'MOTORPLUS GESTIÓN  /  GRUPO 10', 0.65, 7.13, 9, 0.2, 13, dark ? 'CFCFCF' : C.gray);
  text(
    slide,
    `${String(number).padStart(2, '0')} / 24`,
    11.65,
    7.1,
    1.03,
    0.25,
    16,
    dark ? C.yellow : C.black,
    true,
    { align: 'right' },
  );
}
function create(title, tag = 'MOTORPLUS · PRIMER PROTOTIPO', dark = false) {
  const slide = pptx.addSlide();
  const number = pptx._slides.length;
  slide.background = { color: dark ? C.black : C.pale };
  rect(slide, 0, 0, 0.17, 7.5, C.yellow);
  text(slide, tag, 0.65, 0.3, 10.4, 0.3, 16, dark ? C.yellow : C.gray, true, { charSpacing: 1.5 });
  text(slide, title, 0.65, 0.85, 12.05, 1.04, 40, dark ? C.white : C.black, true);
  rect(slide, 11.82, 0.19, 0.88, 0.53, C.yellow);
  slide.addImage({
    data: logo,
    x: 11.93,
    y: 0.23,
    w: 0.66,
    h: 0.44,
    altText: 'UPN · Universidad Privada del Norte',
  });
  footer(slide, number, dark);
  return slide;
}
function addNotes(slide, title, speech, source, timing = '45–60 segundos') {
  const n = pptx._slides.length;
  const full = `LÁMINA ${n} DE 24 — ${title}\n\nGUION SUGERIDO (${timing})\n${speech}\n\nFUENTE Y ALCANCE\n${source}\n\nLa exposición corresponde al primer prototipo académico. Las pruebas acreditadas son locales con H2; MySQL, Docker Compose y HTTPS siguen pendientes de comprobación.`;
  slide.addNotes(full);
  notes.push({ numero: n, titulo: title, notas: full });
}
function bullet(slide, title, detail, x, y, w = 3.8, dark = false) {
  rect(slide, x, y + 0.1, 0.09, 0.4, C.yellow);
  text(slide, title, x + 0.24, y, w - 0.24, 0.8, 28, dark ? C.white : C.black, true);
  if (detail) text(slide, detail, x + 0.24, y + 0.9, w - 0.24, 1.3, 24, dark ? 'D8D8D8' : C.gray);
}
function card(slide, x, y, w, h, heading, body, dark = false) {
  rect(slide, x, y, w, h, dark ? C.black : C.white, dark ? C.black : C.line);
  rect(slide, x, y, w, 0.08, C.yellow);
  const compact = h < 2.5;
  text(
    slide,
    heading,
    x + 0.25,
    y + 0.23,
    w - 0.5,
    compact ? 0.65 : 0.9,
    compact ? 26 : 28,
    dark ? C.yellow : C.black,
    true,
  );
  text(
    slide,
    body,
    x + 0.25,
    y + (compact ? 1.0 : 1.3),
    w - 0.5,
    h - (compact ? 1.1 : 1.5),
    24,
    dark ? C.white : C.gray,
  );
}
function imageDimensions(file) {
  const data = fs.readFileSync(file);
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
}
function picture(slide, fileName, box, crop, label) {
  const file = path.join(root, 'docs/evidencias', fileName);
  const [iw, ih] = imageDimensions(file);
  const region = crop || [0, 0, iw, ih];
  const scale = Math.min((box.w - 0.2) / region[2], (box.h - 0.2) / region[3]);
  const w = region[2] * scale,
    h = region[3] * scale,
    x = box.x + (box.w - w) / 2,
    y = box.y + (box.h - h) / 2;
  rect(slide, box.x, box.y, box.w, box.h, C.white, C.black);
  const objectName = `captura-${pptx._slides.length}-${fileName}-${Object.keys(crops).length}`;
  slide.addImage({ path: file, x, y, w, h, objectName, altText: label });
  if (crop)
    crops[objectName] = {
      l: Math.round((region[0] / iw) * 100000),
      t: Math.round((region[1] / ih) * 100000),
      r: Math.round(((iw - region[0] - region[2]) / iw) * 100000),
      b: Math.round(((ih - region[1] - region[3]) / ih) * 100000),
    };
}
function badge(slide, label, x, y, w = 3.5, dark = false) {
  rect(slide, x, y, w, 0.48, dark ? C.yellow : C.black);
  text(slide, label, x + 0.12, y + 0.09, w - 0.24, 0.3, 18, dark ? C.black : C.white, true);
}
async function main() {
  const doc = await JSZip.loadAsync(
    fs.readFileSync(path.join(root, 'docs/informe-académico/avances-informe.docx')),
  );
  logo = 'data:image/png;base64,' + (await doc.file('word/media/image3.png').async('base64'));
  // 01 — Portada
  {
    const s = create('', 'SOLUCIONES WEB Y APLICACIONES DISTRIBUIDAS', true);
    rect(s, 8.58, 0, 4.76, 7.01, C.yellow);
    text(s, 'MotorPlus\nGestión', 0.75, 1.55, 8.0, 2.2, 66, C.white, true);
    text(s, 'Órdenes de servicio e\nhistorial de vehículos', 0.78, 4.08, 7.3, 1.15, 32, C.white);
    text(s, 'PRIMER PROTOTIPO', 0.78, 5.66, 7.0, 0.45, 25, C.yellow, true);
    text(s, 'Grupo 10 · 24 de noviembre de 2026', 0.78, 6.33, 7.2, 0.35, 20, 'D8D8D8');
    s.addImage({
      data: logo,
      x: 9.15,
      y: 1.45,
      w: 3.58,
      h: 2.38,
      altText: 'Universidad Privada del Norte',
    });
    text(s, 'Un taller.\nUn registro.\nTodo conectado.', 9.1, 4.18, 3.62, 1.9, 31, C.black, true);
    addNotes(
      s,
      'MotorPlus Gestión',
      'Presentamos MotorPlus Gestión, una aplicación web académica para centralizar las órdenes de servicio y el historial de los vehículos de un taller mecánico. El proyecto pertenece al curso Soluciones Web y Aplicaciones Distribuidas. Durante la presentación mostraremos el problema, la solución construida, las pantallas del prototipo y las pruebas realizadas. Conviene aclarar desde el inicio que este es un avance funcional comprobado localmente y que todavía no presentamos una publicación en Internet. El caso MotorPlus y los datos de demostración son ficticios.',
      'Informe final, capítulos 1 y 6; docs/estado-implementacion.md. Logo reutilizado del material académico proporcionado.',
      '30–40 segundos',
    );
  }
  // 02 — Propuesta de valor
  {
    const s = create('Todo el taller, en un solo lugar.');
    card(s, 0.65, 2.18, 3.72, 3.48, 'Registrar', 'Clientes, vehículos\ny órdenes.');
    card(s, 4.8, 2.18, 3.72, 3.48, 'Acompañar', 'Asignación, avances\ny observaciones.', true);
    card(s, 8.95, 2.18, 3.72, 3.48, 'Consultar', 'Estado del trabajo\ne historial.');
    text(
      s,
      'Un registro compartido, del ingreso a la entrega.',
      0.8,
      6.08,
      11.7,
      0.65,
      27,
      C.black,
      true,
    );
    addNotes(
      s,
      'La propuesta de valor',
      'La idea central se resume en tres acciones. Primero, registrar el ingreso con sus datos básicos. Segundo, acompañar el trabajo mediante un responsable, estados y observaciones. Tercero, consultar lo realizado cuando el cliente vuelve. La aplicación permite que recepción y mecánicos trabajen sobre la misma información. Esta centralización es la propuesta de valor; no estamos afirmando todavía un ahorro de tiempo medido. Más adelante veremos cómo el prototipo realiza este recorrido y qué partes se comprobaron con pruebas.',
      'Informe final, objetivos y alcance; RF02–RF08.',
    );
  }
  // 03 — Contexto
  {
    const s = create('Un caso pequeño, un reto concreto.');
    const stats = [
      ['6', 'trabajadores'],
      ['40', 'vehículos por semana'],
      ['600', 'clientes estimados'],
    ];
    stats.forEach(([v, l], i) => {
      const x = 0.65 + i * 4.15;
      rect(s, x, 2.17, 3.72, 2.65, i === 1 ? C.black : C.yellow);
      text(s, v, x + 0.22, 2.42, 3.28, 1.3, 78, i === 1 ? C.yellow : C.black, true);
      text(s, l, x + 0.22, 4.08, 3.28, 0.55, 24, i === 1 ? C.white : C.black);
    });
    text(s, 'Taller MotorPlus · Lima, Perú', 0.75, 5.32, 11.7, 0.5, 30, C.black, true);
    text(
      s,
      'Cifras del escenario ficticio; no son mediciones de una empresa real.',
      0.75,
      6.06,
      11.75,
      0.6,
      24,
      C.gray,
    );
    addNotes(
      s,
      'Contexto del caso',
      'MotorPlus representa un taller pequeño de Lima. El caso considera un propietario administrador, una recepcionista y cuatro mecánicos. Las cifras de cuarenta vehículos semanales y unos seiscientos clientes sirven para dimensionar el escenario académico y proceden del planteamiento del informe. Es importante decir que no son resultados de una visita de campo ni mediciones reales. El tamaño elegido permite desarrollar un sistema útil sin introducir infraestructura innecesaria. Al mismo tiempo, exige que varios usuarios puedan consultar y actualizar una fuente compartida de información.',
      'Informe final, sección 1.3. Escenario ficticio.',
    );
  }
  // 04 — Problema
  {
    const s = create('La información estaba dispersa.', 'EL PROBLEMA', true);
    bullet(s, 'Cuadernos y hojas', 'Órdenes difíciles\nde seguir.', 0.8, 2.26, 3.65, true);
    bullet(s, 'Excel en recepción', 'Historial lento\nde consultar.', 4.88, 2.26, 3.65, true);
    bullet(s, 'Coordinación verbal', 'Asignaciones\npoco visibles.', 8.96, 2.26, 3.65, true);
    rect(s, 0.8, 5.65, 11.72, 0.75, C.yellow);
    text(
      s,
      'Consecuencia: consultas lentas y riesgo de perder información.',
      1.02,
      5.81,
      11.25,
      0.45,
      26,
      C.black,
      true,
    );
    addNotes(
      s,
      'Problema identificado',
      'El problema no es simplemente la ausencia de una aplicación. En el escenario del informe, las órdenes se anotan en cuadernos y hojas, mientras el historial depende de una hoja de cálculo en recepción. Cuando alguien necesita conocer el avance, debe consultar a otra persona o buscar registros dispersos. Esto dificulta las asignaciones y aumenta el riesgo de pérdida de información. La consecuencia que buscamos atender es operativa y concreta: conocer quién trabaja sobre cada vehículo y conservar lo realizado. Las cifras de demora del informe pertenecen al caso simulado.',
      'Informe final, secciones 1.2 y 1.7.',
    );
  }
  // 05 — Objetivo y límites
  {
    const s = create('Centralizar sin ampliar el alcance.');
    rect(s, 0.65, 2.05, 7.15, 3.96, C.yellow);
    text(s, 'Objetivo', 0.95, 2.34, 6.55, 0.65, 34, C.black, true);
    text(
      s,
      'Registrar órdenes,\nseguir cada atención\ny conservar el historial.',
      0.95,
      3.28,
      6.5,
      2.2,
      32,
      C.black,
      true,
    );
    text(s, 'FUERA DEL MVP', 8.35, 2.2, 4.2, 0.5, 24, C.black, true);
    text(
      s,
      'Facturación y pagos\nInventario de repuestos\nPortal de clientes\nNotificaciones automáticas',
      8.35,
      3.01,
      4.1,
      2.8,
      25,
      C.gray,
      false,
    );
    addNotes(
      s,
      'Objetivo y alcance',
      'El objetivo es desarrollar una aplicación web que centralice las órdenes y el historial, con información disponible para los distintos roles del taller. El MVP incluye clientes, vehículos, órdenes, observaciones y control del estado. Para mantener un alcance realizable, quedan fuera facturación, pagos, inventario, portal de clientes y notificaciones. Tampoco hay administración de cuentas desde la interfaz: se utilizan usuarios precargados de demostración. Estas exclusiones son deliberadas y ayudan a completar un flujo de negocio verificable dentro del plazo académico.',
      'Informe final, secciones 1.5, 1.6 y 2.6; decisiones de implementación.',
    );
  }
  // 06 — Roles
  {
    const s = create('Tres roles. Permisos distintos.');
    card(
      s,
      0.65,
      2.18,
      3.72,
      3.8,
      'Recepción',
      'Registra ingresos.\nCrea órdenes.\nConfirma la entrega.',
    );
    card(
      s,
      4.8,
      2.18,
      3.72,
      3.8,
      'Mecánico',
      'Ve sus órdenes.\nInforma avances.\nAgrega observaciones.',
      true,
    );
    card(
      s,
      8.95,
      2.18,
      3.72,
      3.8,
      'Administrador',
      'Supervisa el taller.\nConsulta el historial.\nGestiona la operación.',
    );
    text(
      s,
      'La API valida los permisos; ocultar botones no basta.',
      0.8,
      6.23,
      11.7,
      0.45,
      25,
      C.black,
      true,
    );
    addNotes(
      s,
      'Usuarios y permisos',
      'La recepcionista registra clientes y vehículos, crea órdenes y confirma entregas. El mecánico consulta únicamente sus órdenes asignadas, informa avances y agrega observaciones. El administrador dispone de una visión completa de la operación. El control no se limita al menú de Angular: la API verifica identidad, rol y propiedad del recurso. Por ejemplo, un mecánico que conoce el identificador de una orden ajena recibe un rechazo del servidor. La gestión de cuentas desde la interfaz quedó fuera del MVP; las cuentas para la exposición ya están precargadas.',
      'Informe final, usuarios y matriz de permisos; pruebas de integración y api-http-results.json.',
    );
  }
  // 07 — Estados
  {
    const s = create('Un recorrido de atención definido.');
    const labels = ['Pendiente', 'En\nreparación', 'Listo para\nentrega', 'Entregado'];
    labels.forEach((l, i) => {
      const x = 0.65 + i * 3.15;
      rect(s, x, 2.55, 2.6, 2.02, i === 3 ? C.yellow : C.black);
      text(s, l, x + 0.15, 3.0, 2.3, 1.16, 27, i === 3 ? C.black : C.white, true, {
        align: 'center',
        valign: 'mid',
      });
      if (i < 3) line(s, x + 2.72, 3.58, x + 3.03, 3.58, C.black, 3, true);
    });
    text(s, 'Sin saltos ni retrocesos.', 0.8, 5.25, 11.7, 0.55, 32, C.black, true);
    text(
      s,
      'La entrega la confirma recepción o administración.',
      0.8,
      6.04,
      11.7,
      0.55,
      26,
      C.gray,
    );
    addNotes(
      s,
      'Flujo de estados',
      'Toda orden nace pendiente. Luego se inicia la reparación, se marca el trabajo como listo y finalmente se confirma la entrega. El sistema impide saltos y retrocesos. El mecánico asignado puede avanzar hasta listo para entrega; la confirmación final corresponde a recepción o administración. Al entregar se guarda la fecha y la orden queda en modo de consulta. Este recorrido es importante porque convierte la aplicación en un sistema de proceso, además de un conjunto de registros. Las transiciones y los permisos se probaron en la API y en el navegador.',
      'Informe final, reglas de negocio; EstadoOrden y OrdenService; pruebas del flujo completo.',
    );
  }
  // 08 — Reglas
  {
    const s = create('Reglas que protegen la operación.');
    const items = [
      ['Una orden abierta', 'Por vehículo.'],
      ['Kilometraje coherente', 'Nunca menor al registrado.'],
      ['Asignación válida', 'Mecánico activo y autorizado.'],
      ['Datos conservados', 'Baja lógica e historial.'],
    ];
    items.forEach(([a, b], i) =>
      card(s, 0.65 + (i % 2) * 6.18, 2.05 + Math.floor(i / 2) * 2.32, 5.85, 2.05, a, b, i === 1),
    );
    addNotes(
      s,
      'Reglas de negocio',
      'Se definieron reglas concretas para evitar inconsistencias. Un vehículo solo puede tener una orden abierta; el kilometraje no puede disminuir; el mecánico debe existir y estar activo; y los registros se desactivan sin eliminar el historial. También se valida que la fecha estimada no sea anterior al día de negocio en Lima. Cada regla vive en el backend y no depende exclusivamente de formularios. En particular, la creación bloquea la ficha del vehículo para evitar que dos solicitudes simultáneas generen dos órdenes abiertas. Los escenarios concurrentes se comprobaron en H2 y deberán repetirse con MySQL.',
      'RF03, RF04 y RF09; OrdenService y VehiculoService; pruebas de concurrencia.',
    );
  }
  // 09 — Aceptación
  {
    const s = create('Requisitos que se pueden comprobar.');
    rect(s, 0.65, 2.08, 5.85, 4.42, C.white, C.line);
    rect(s, 6.83, 2.08, 5.85, 4.42, C.black);
    text(s, 'HU04 · Crear una orden', 0.95, 2.35, 5.2, 0.6, 28, C.black, true);
    text(
      s,
      'Dado un vehículo activo\ny datos válidos,\ncuando registro la atención,\nentonces se crea una orden\nen estado Pendiente.',
      0.95,
      3.22,
      5.2,
      2.8,
      25,
      C.gray,
    );
    text(s, 'HU06 · Informar avances', 7.13, 2.35, 5.2, 0.6, 28, C.yellow, true);
    text(
      s,
      'Dada una orden propia,\ncuando intento saltar\nun estado,\nentonces la API rechaza\nla transición.',
      7.13,
      3.22,
      5.2,
      2.8,
      25,
      C.white,
    );
    addNotes(
      s,
      'Historias y criterios de aceptación',
      'Las historias se redactaron desde el punto de vista del usuario y se acompañan de criterios de aceptación. Aquí se muestran dos ejemplos abreviados. Crear una orden exige un vehículo activo y datos válidos; el resultado esperado es una orden pendiente. Informar avances no significa poder elegir cualquier estado: un salto debe rechazarse. Estos criterios guían tanto la implementación como las pruebas. La presentación resume dos historias, mientras el informe contiene diez y al menos dos criterios por historia. Las mediciones de usabilidad y rendimiento permanecen separadas de la verificación funcional.',
      'Informe final, capítulo 3: HU01–HU10 y criterios; pruebas JUnit.',
    );
  }
  // 10 — Arquitectura
  {
    const s = create('Tres capas, un flujo integrado.');
    const boxes = [
      ['Angular', 'Interfaz y formularios'],
      ['Spring Boot', 'Reglas, permisos y API'],
      ['Persistencia', 'H2 local · MySQL previsto'],
    ];
    boxes.forEach(([a, b], i) => {
      const x = 0.65 + i * 4.15;
      rect(s, x, 2.52, 3.72, 2.38, i === 1 ? C.black : C.yellow);
      text(s, a, x + 0.2, 2.98, 3.32, 0.7, 34, i === 1 ? C.yellow : C.black, true, {
        align: 'center',
      });
      text(s, b, x + 0.22, 4.03, 3.28, 0.65, 23, i === 1 ? C.white : C.black, false, {
        align: 'center',
      });
      if (i < 2) line(s, x + 3.8, 3.7, x + 4.05, 3.7, C.black, 3, true);
    });
    text(
      s,
      'API: HTTP / JSON local; HTTPS pendiente. Datos: JDBC.',
      0.8,
      5.58,
      11.7,
      0.8,
      26,
      C.gray,
    );
    addNotes(
      s,
      'Arquitectura por capas',
      'Angular concentra la presentación. Spring Boot expone una API REST y separa controladores, servicios y repositorios. JPA/Hibernate conecta el dominio con la base de datos. La comunicación del navegador utiliza JSON sobre HTTP en la demostración y HTTPS está previsto para el despliegue. El acceso del backend a la base utiliza JDBC. H2 permite una ejecución local persistente; MySQL 8.4 es el entorno preparado con Compose, aún pendiente de comprobación. Tener tres capas no implica usar microservicios: se mantiene un único backend, proporcionado al tamaño del proyecto.',
      'Informe final, capítulo 4; backend/ y frontend/; compose.yaml.',
    );
  }
  // 11 — Datos
  {
    const s = create('Los datos conservan la historia.');
    const entities = [
      ['Cliente', 0.65, 2.3, 2.6],
      ['Vehículo', 4.1, 2.3, 2.6],
      ['Orden', 7.55, 2.3, 2.6],
      ['Observación', 9.95, 4.95, 2.72],
      ['Usuario', 3.4, 4.95, 2.6],
      ['Tipo de servicio', 6.65, 4.95, 2.85],
    ];
    entities.forEach(([name, x, y, w], i) => {
      rect(s, x, y, w, 1.05, i === 2 ? C.yellow : C.white, i === 2 ? C.yellow : C.black);
      text(
        s,
        name,
        x + 0.12,
        y + 0.28,
        w - 0.24,
        0.5,
        name === 'Tipo de servicio' ? 23 : 28,
        C.black,
        true,
        { align: 'center' },
      );
    });
    line(s, 3.25, 2.82, 4.0, 2.82, C.black, 2, true);
    line(s, 6.7, 2.82, 7.45, 2.82, C.black, 2, true);
    line(s, 8.85, 3.45, 11.2, 4.78, C.black, 2, true);
    line(s, 5.0, 4.8, 8.0, 3.45, C.black, 2, true);
    line(s, 8.05, 4.8, 8.85, 3.45, C.black, 2, true);
    text(s, '1 cliente → varios vehículos → varias atenciones', 0.75, 6.32, 11.7, 0.45, 24, C.gray);
    addNotes(
      s,
      'Modelo de datos',
      'El vínculo principal une cliente, vehículo y orden de servicio. Un cliente puede tener varios vehículos y cada vehículo conserva varias atenciones a lo largo del tiempo. Cada orden referencia un usuario con rol de mecánico y un tipo de servicio. Las observaciones incluyen su autor y fecha. Este esquema de exposición es una simplificación del diagrama entidad-relación del informe; no enumera todos los atributos ni todas las cardinalidades. La regla de una sola orden abierta por vehículo se valida como regla de negocio y no debe confundirse con la relación histórica de muchas órdenes.',
      'Informe final, modelo de datos y diagrama Mermaid 03-modelo-datos.mmd; migración Flyway V1.',
    );
  }
  // 12 — Tecnologías
  {
    const s = create('Tecnologías con una decisión clara.');
    const data = [
      ['Frontend', 'Angular 21.2.26\nBootstrap 5.3.8'],
      ['Backend', 'Java 21\nSpring Boot 3.5.16'],
      ['Comprobado localmente', 'H2 persistente\nH2 para integración'],
      ['Preparado para validar', 'MySQL 8.4\nDocker Compose'],
    ];
    data.forEach(([a, b], i) =>
      card(s, 0.65 + (i % 2) * 6.18, 2.05 + Math.floor(i / 2) * 2.32, 5.85, 2.05, a, b, i === 3),
    );
    addNotes(
      s,
      'Stack y decisiones',
      'Se fijaron versiones para que el proyecto pueda reproducirse. Angular utiliza Bootstrap y estilos propios. El backend emplea Java 21, Spring Boot, Spring Security, JPA y Flyway. Maven Wrapper y el archivo de bloqueo de npm fijan la construcción. La decisión importante de esta lámina es separar dos estados: H2 fue utilizado en las verificaciones locales; MySQL y Docker Compose están configurados, pero no ejecutados en el entorno de esta revisión. Por eso no presentamos los resultados de H2 como si fueran pruebas de MySQL.',
      'README.md; pom.xml; package.json; docs/estado-implementacion.md.',
    );
  }
  // 13 — Login
  {
    const s = create('Acceso con identidad y rol.', 'EL PROTOTIPO EN PANTALLA');
    bullet(s, 'Cuenta del taller', 'Credenciales para\ncada usuario.', 0.7, 2.22, 4.1);
    bullet(s, 'Sesión en memoria', 'Recargar exige\ningresar otra vez.', 0.7, 4.45, 4.1);
    picture(
      s,
      'E01-login.png',
      { x: 5.05, y: 2.02, w: 7.62, h: 4.73 },
      [850, 240, 470, 535],
      'E01 · Pantalla de acceso local',
    );
    addNotes(
      s,
      'Demostración: acceso',
      'Esta es una captura real del acceso al prototipo. Se utilizan cuentas ficticias precargadas para los tres roles. La contraseña se verifica en el backend con BCrypt y la sesión utiliza un JWT de treinta minutos. El token se conserva en memoria del cliente, por lo que recargar la página requiere un nuevo acceso. La API comprueba que el usuario continúe activo. La captura se encuadra en el formulario para facilitar su lectura, conservando la imagen original incrustada. Si se realiza una demostración en vivo, ingresar primero como recepcionista y evitar mostrar contraseñas en pantalla.',
      'docs/evidencias/E01-login.png; AuthService y SecurityConfig; RF01.',
    );
  }
  // 14 — Tablero
  {
    const s = create('Un panel para seguir la operación.', 'EL PROTOTIPO EN PANTALLA');
    text(
      s,
      'Estados visibles.\nResponsables claros.\nBúsqueda por placa.',
      0.75,
      2.35,
      3.6,
      2.7,
      29,
      C.black,
      true,
    );
    badge(s, 'DATOS DE LA API', 0.75, 5.62, 3.54);
    picture(
      s,
      'E02-panel-recepcion.png',
      { x: 4.72, y: 2.03, w: 7.95, h: 4.73 },
      [275, 150, 1130, 790],
      'E02 · Panel de recepción con órdenes reales de prueba',
    );
    addNotes(
      s,
      'Demostración: panel de órdenes',
      'El panel muestra las órdenes agrupadas por estado y permite buscar por placa, cliente o código. Las tarjetas de esta imagen se obtuvieron de la API: no son datos escritos directamente en los componentes. Los indicadores consultan totales filtrados, mientras las tarjetas corresponden a la página visible. También existe vista de lista y filtros para consultar atenciones entregadas. La actualización periódica ocurre mientras la vista permanece visible. El encuadre destaca los indicadores y las primeras tarjetas. Los datos corresponden al escenario ficticio y el número de órdenes cambia según las pruebas realizadas.',
      'docs/evidencias/E02-panel-recepcion.png; OrdersComponent; RF05–RF06.',
    );
  }
  // 15 — Nueva orden
  {
    const s = create('Registrar una orden con validación.', 'EL PROTOTIPO EN PANTALLA');
    bullet(s, 'Identificar', 'Cliente y vehículo.', 0.72, 2.15, 3.85);
    bullet(s, 'Asignar', 'Servicio y mecánico.', 0.72, 3.63, 3.85);
    bullet(s, 'Estimar', 'Kilometraje, fecha y costo.', 0.72, 5.12, 3.85);
    picture(
      s,
      'E03-nueva-orden.png',
      { x: 4.9, y: 2.02, w: 7.77, h: 4.73 },
      [300, 700, 780, 605],
      'E03 · Datos de trabajo y recepción de una orden',
    );
    addNotes(
      s,
      'Demostración: nueva orden',
      'El registro enlaza un vehículo existente con su propietario. Después se define el servicio, se asigna un mecánico activo y se describe el problema. La recepción registra kilometraje, fecha estimada y, si corresponde, costo estimado. El encuadre de la captura destaca el trabajo y la estimación. El costo es opcional y no representa una factura. La interfaz valida los campos, pero el backend repite las validaciones y aplica las reglas de negocio. Durante la prueba de navegador se crearon el cliente y el vehículo antes de completar esta orden.',
      'docs/evidencias/E03-nueva-orden.png; OrderFormComponent; HU04 y RF04.',
    );
  }
  // 16 — Detalle
  {
    const s = create('El registro se convierte en atención.', 'EL PROTOTIPO EN PANTALLA');
    picture(
      s,
      'E04-detalle-orden.png',
      { x: 0.65, y: 2.05, w: 12.02, h: 3.98 },
      [280, 150, 1125, 700],
      'E04 · Confirmación de creación y detalle de orden',
    );
    text(s, 'Código único', 0.85, 6.31, 3.6, 0.45, 27, C.black, true);
    text(s, 'Mecánico asignado', 4.55, 6.31, 4.1, 0.45, 27, C.black, true);
    text(s, 'Estado inicial', 9.13, 6.31, 3.2, 0.45, 27, C.black, true);
    addNotes(
      s,
      'Demostración: detalle de orden',
      'Después de guardar, la aplicación confirma el registro y abre el detalle. Aquí se visualizan código, vehículo, propietario, servicio, mecánico y estado. El código deriva del identificador de base de datos y puede tener huecos; no es numeración fiscal. La creación de la orden y la actualización del kilometraje se realizan dentro de una transacción. Esta captura permite relacionar el formulario anterior con un recurso efectivamente consultado. A partir de este detalle comienza el seguimiento del trabajo, incluyendo observaciones y cambios de estado.',
      'docs/evidencias/E04-detalle-orden.png; OrdenService.create; pruebas de persistencia y rollback.',
    );
  }
  // 17 — Mecánico
  {
    const s = create('El mecánico documenta el avance.', 'EL PROTOTIPO EN PANTALLA');
    text(
      s,
      'Orden propia.\nObservación con autor.\nTrabajo listo.',
      0.75,
      2.35,
      3.8,
      2.9,
      29,
      C.black,
      true,
    );
    badge(s, 'ENTREGA: RECEPCIÓN', 0.75, 5.85, 3.76);
    picture(
      s,
      'E05-mecanico-listo.png',
      { x: 4.9, y: 2.02, w: 7.77, h: 4.73 },
      [280, 230, 965, 780],
      'E05 · Sesión del mecánico y estado listo para entrega',
    );
    addNotes(
      s,
      'Demostración: trabajo del mecánico',
      'La prueba abrió una sesión independiente de mecánico. Este usuario consultó su orden, inició la reparación, agregó una observación y marcó el trabajo como listo para entrega. Se conserva el autor y la fecha de la observación. La interfaz informa que recepción confirmará la entrega. La ausencia de ese botón facilita la experiencia, pero la protección real se verifica también en la API. Las pruebas comprueban que un mecánico no pueda consultar ni modificar órdenes ajenas, aunque conozca sus identificadores. La captura se encuadra en el estado y los datos de la atención.',
      'docs/evidencias/E05-mecanico-listo.png; RF05, RF06 y RF08; pruebas de permisos cruzados.',
    );
  }
  // 18 — Historial
  {
    const s = create('La entrega deja un historial útil.', 'EL PROTOTIPO EN PANTALLA');
    text(
      s,
      'La misma atención permanece consultable después del cierre.',
      0.75,
      1.95,
      11.8,
      0.85,
      29,
      C.gray,
    );
    picture(
      s,
      'E06-historial-entrega.png',
      { x: 0.65, y: 3.05, w: 12.02, h: 3.22 },
      [280, 480, 1125, 295],
      'E06 · Historial con orden entregada',
    );
    addNotes(
      s,
      'Demostración: entrega e historial',
      'La recepcionista confirmó la entrega y después volvió a consultar el historial del vehículo. La fila muestra la misma orden como entregada, con servicio y costo estimado. No se trata de un boceto: la consulta se realizó después de la escritura en la base local. El historial se conserva también cuando un vehículo se desactiva, según las reglas del sistema. Esto permite consultar atenciones previas sin mantener hojas separadas. En una exposición en vivo se puede abrir la orden desde el historial para mostrar que queda en modo de consulta.',
      'docs/evidencias/E06-historial-entrega.png; RF06–RF07; prueba Playwright del flujo completo.',
    );
  }
  // 19 — Móvil
  {
    const s = create('Una vista móvil comprobada.', 'EL PROTOTIPO EN PANTALLA');
    text(s, '360 px', 0.82, 2.32, 6.25, 1.25, 72, C.black, true);
    text(
      s,
      'Navegación móvil.\nBúsqueda de clientes.\nMensajes de lista vacía.',
      0.86,
      4.02,
      6.35,
      2.1,
      28,
      C.gray,
    );
    picture(
      s,
      'E07-movil-clientes.png',
      { x: 8.25, y: 1.95, w: 3.68, h: 4.95 },
      null,
      'E07 · Administración en vista móvil de 360 píxeles',
    );
    addNotes(
      s,
      'Demostración: adaptación a móvil',
      'Se comprobó una sesión de administración en una ventana de 360 píxeles de ancho. La prueba abrió el menú móvil, navegó a clientes y realizó una búsqueda sin coincidencias. También comprobó que la página no excediera el ancho del dispositivo y que recargar eliminara la sesión en memoria. Esta imagen acredita esa vista concreta. No debe presentarse como una auditoría integral de accesibilidad ni como prueba de todos los recorridos del sistema en todos los teléfonos. Las tareas con usuarios y las mediciones de usabilidad siguen pendientes.',
      'docs/evidencias/E07-movil-clientes.png; segunda prueba Playwright; verificación parcial de RNF03.',
    );
  }
  // 20 — Errores
  {
    const s = create('Un error no debe borrar el trabajo.', 'RECUPERACIÓN DE ERRORES');
    badge(s, 'RESPUESTA SIMULADA', 0.75, 2.03, 4.1);
    text(s, '409', 0.8, 2.92, 3.1, 1.2, 78, C.black, true);
    text(
      s,
      'Mensaje claro.\nDatos conservados.\nPosibilidad de corregir.',
      0.85,
      4.4,
      4.2,
      1.85,
      27,
      C.gray,
    );
    picture(
      s,
      'E08-error-recuperable.png',
      { x: 5.4, y: 2.03, w: 7.27, h: 0.9 },
      [285, 285, 1118, 60],
      'E08 · Mensaje 409 simulado',
    );
    picture(
      s,
      'E08-error-recuperable.png',
      { x: 5.4, y: 3.12, w: 7.27, h: 3.64 },
      [300, 790, 775, 300],
      'E08 · Descripción y selección conservadas tras el error',
    );
    addNotes(
      s,
      'Recuperación de errores',
      'Esta lámina muestra una prueba controlada del frontend. Playwright interceptó una respuesta y devolvió un 409 para comprobar que el mensaje se mostrara sin perder los datos del formulario. Por eso la lámina indica expresamente respuesta simulada. La captura no acredita un conflicto real de negocio. Los conflictos reales, como una transición inválida o una versión desactualizada, se comprobaron por separado mediante integración y HTTP. El objetivo de esta prueba es distinto: verificar la reacción de la interfaz ante una respuesta de error y conservar el trabajo del usuario.',
      'docs/evidencias/E08-error-recuperable.png; frontend-checks.json, tercer caso con respuestas interceptadas.',
    );
  }
  // 21 — Resultados
  {
    const s = create('Qué se ha comprobado.', 'RESULTADOS LOCALES', true);
    [
      ['16', 'pruebas de\nintegración'],
      ['3', 'recorridos de\nnavegador'],
      ['15', 'comprobaciones\nHTTP reales'],
    ].forEach(([n, l], i) => {
      const x = 0.75 + i * 4.1;
      text(s, n, x, 2.27, 3.7, 1.68, 98, C.yellow, true);
      text(s, l, x, 4.35, 3.7, 1.1, 28, C.white);
    });
    text(
      s,
      'Resultados aprobados en entorno local con H2.',
      0.85,
      6.15,
      11.8,
      0.55,
      28,
      C.white,
      true,
    );
    addNotes(
      s,
      'Resultados de verificación',
      'El backend cuenta con dieciséis pruebas de integración aprobadas, el navegador con tres pruebas aprobadas y el servidor local con quince comprobaciones HTTP reales aprobadas. Son categorías distintas y con cobertura superpuesta; no deben sumarse para afirmar un total de casos independientes. Las pruebas cubren autenticación, validaciones, permisos, estados, bajas, concurrencia y rollback. Las compilaciones de Angular y del JAR también pasaron. Los registros están en docs/evidencias y no contienen tokens. Estas cifras describen verificaciones funcionales locales, no rendimiento ni validación de producción.',
      'backend-test-results.json: 16; frontend-checks.json: 3; api-http-results.json: 15.',
    );
  }
  // 22 — Seguridad e integridad
  {
    const s = create('Permisos e integridad, en el servidor.');
    rect(s, 0.65, 2.08, 5.85, 2.08, C.black);
    text(s, '403', 0.92, 2.28, 2.0, 0.9, 54, C.yellow, true);
    text(s, 'Orden ajena\nprotegida', 3.0, 2.37, 3.05, 1.15, 25, C.white, true);
    rect(s, 6.83, 2.08, 5.85, 2.08, C.yellow);
    text(s, '409', 7.1, 2.28, 2.0, 0.9, 54, C.black, true);
    text(s, 'Versión antigua\nrechazada', 9.2, 2.37, 3.15, 1.15, 25, C.black, true);
    card(s, 0.65, 4.58, 5.85, 1.95, 'Concurrencia', 'Una sola orden abierta.');
    card(s, 6.83, 4.58, 5.85, 1.95, 'Rollback', 'Orden y kilometraje juntos.');
    addNotes(
      s,
      'Seguridad e integridad comprobadas',
      'Se verificó que consultar una orden ajena genera 403 y que intentar actualizar una versión antigua genera 409. Además, dos creaciones simultáneas para el mismo vehículo admiten una sola orden abierta. Dos cambios simultáneos de estado no deben sobrescribirse. Para comprobar atomicidad se indujo un fallo controlado dentro de una transacción exterior, antes de su commit, y se confirmó que orden y kilometraje se revirtieran juntos. Es preciso mencionar ese mecanismo: no se afirma que el fallo se haya provocado exactamente entre dos instrucciones específicas. Estas verificaciones se realizaron en H2.',
      'Pruebas concurrentCreationAllowsOnlyOneOpenOrder, concurrentStateChangesCannotOverwriteEachOther y transactionFailureRollsBackOrderAndMileageTogether; resultados HTTP.',
    );
  }
  // 23 — Próximos pasos
  {
    const s = create('Lo que falta para cerrar la entrega.');
    const next = [
      ['Validar MySQL', 'Ejecutar Compose\ny repetir las pruebas.'],
      ['Publicar con HTTPS', 'Verificar acceso externo\ny certificados.'],
      ['Medir la calidad', 'Rendimiento, usabilidad\ny accesibilidad.'],
    ];
    next.forEach(([a, b], i) => card(s, 0.65 + i * 4.15, 2.18, 3.72, 3.65, a, b, i === 1));
    text(s, 'SOAP: confirmar la exigencia con el docente.', 0.8, 6.23, 11.7, 0.48, 26, C.gray);
    addNotes(
      s,
      'Pendientes para la entrega final',
      'El avance puede demostrarse localmente, pero quedan tres bloques de cierre. Primero, ejecutar el entorno preparado con MySQL 8.4 y Docker Compose, y repetir las pruebas críticas. Docker facilita reproducir el entorno, aunque no es por sí mismo una obligación del sílabo. Segundo, elegir alojamiento, publicar por HTTPS y verificar el flujo desde otro dispositivo. Tercero, realizar las mediciones previstas de rendimiento y usabilidad, además de una revisión completa de accesibilidad. La necesidad de SOAP debe contrastarse con el docente, porque aparece en el logro del sílabo y la propuesta base se centra en REST.',
      'Informe final, capítulo 8; docs/estado-implementacion.md. MySQL, HTTPS y mediciones pendientes.',
    );
  }
  // 24 — Cierre
  {
    const s = create('', 'CIERRE · MOTORPLUS GESTIÓN');
    s.background = { color: C.yellow };
    text(
      s,
      'Orden para el taller.\nInformación para el equipo.',
      0.75,
      1.65,
      11.9,
      1.8,
      49,
      C.black,
      true,
    );
    text(
      s,
      'Un prototipo funcional y probado localmente.',
      0.8,
      4.03,
      11.8,
      0.75,
      31,
      C.black,
      true,
    );
    text(s, 'Siguiente hito: MySQL + despliegue HTTPS.', 0.8, 4.93, 11.8, 0.65, 28, C.black);
    rect(s, 0.8, 6.02, 3.2, 0.67, C.black);
    text(s, 'Preguntas', 1.02, 6.12, 2.75, 0.48, 28, C.yellow, true);
    addNotes(
      s,
      'Conclusiones y preguntas',
      'MotorPlus demuestra que el problema puede abordarse con una aplicación por capas y un alcance acotado. El primer prototipo integra frontend, API y persistencia, y permite recorrer la atención hasta el historial. Su relación con el ODS 9 está en la digitalización y en una infraestructura de información compartida y mantenible; no afirmamos ahorros energéticos ni mejoras de tiempo todavía no medidos. El siguiente hito es validar MySQL y el despliegue HTTPS. Cerramos invitando a preguntas sobre decisiones, permisos, pruebas y límites. Podemos volver a las pantallas o al informe para explicar algún aspecto concreto.',
      'Conclusiones del informe; ODS 9 según sílabo; estado de implementación y evidencias locales.',
      '30–45 segundos',
    );
  }
  if (pptx._slides.length !== 24) throw new Error('Se requieren exactamente 24 láminas.');
  await pptx.writeFile({ fileName: output });
  const zip = await JSZip.loadAsync(fs.readFileSync(output));
  const cropFile = path.join('/tmp', 'motorplus-pptx-crops.json');
  fs.writeFileSync(cropFile, JSON.stringify(crops));
  // Modificar solo el encuadre de las imágenes: los archivos PNG originales permanecen íntegros.
  const patch = `from zipfile import ZipFile,ZIP_DEFLATED\nfrom lxml import etree as E\nimport json\np=${JSON.stringify(output)}\nc=json.load(open(${JSON.stringify(cropFile)}))\nwith ZipFile(p) as z:f={n:z.read(n) for n in z.namelist()}\nns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}\nfor name in list(f):\n if name.startswith('ppt/slides/slide') and name.endswith('.xml'):\n  r=E.fromstring(f[name])\n  for pic in r.findall('.//p:pic',ns):\n   pr=pic.find('p:nvPicPr/p:cNvPr',ns)\n   if pr is None or pr.get('name') not in c:continue\n   fill=pic.find('p:blipFill',ns)\n   old=fill.find('a:srcRect',ns)\n   if old is not None:fill.remove(old)\n   src=E.Element('{'+ns['a']+'}srcRect',**{k:str(v) for k,v in c[pr.get('name')].items()})\n   fill.insert(1,src)\n  f[name]=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)\nwith ZipFile(p,'w',ZIP_DEFLATED) as z:\n for name,data in f.items():z.writestr(name,data)\n`;
  cp.execFileSync('python3', ['-c', patch]);
  console.log(`Presentación creada: ${output}`);
  console.log(`Láminas: ${pptx._slides.length}; notas de orador: ${notes.length}.`);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
