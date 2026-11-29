import { test, expect, Page } from '@playwright/test';
import { resolve } from 'node:path';
const password = process.env['DEMO_PASSWORD'] || 'MotorPlus2026!';
const evidence = resolve(__dirname, '../../docs/evidencias');
async function login(page: Page, usuario = 'recepcion01') {
  await page.goto('/login');
  await page.getByLabel('Usuario', { exact: true }).fill(usuario);
  await page.getByLabel('Contraseña', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Ingresar al taller' }).click();
  await expect(
    page.getByRole('heading', { name: 'Órdenes de servicio', exact: true }),
  ).toBeVisible();
  await expect(page.locator('.order-card').first()).toBeVisible();
}

test('flujo real: cliente, vehículo, orden, mecánico, entrega e historial', async ({
  page,
  browser,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/login');
  await page.screenshot({ path: resolve(evidence, 'E01-login.png'), fullPage: true });
  await login(page);
  await page.screenshot({ path: resolve(evidence, 'E02-panel-recepcion.png'), fullPage: true });
  const stamp = Date.now().toString();
  const suffix = stamp.slice(-3);
  const plate = 'TST-' + suffix;
  const name = 'Cliente E2E ' + stamp;
  await page.getByRole('link', { name: 'Clientes', exact: false }).click();
  await page.getByRole('button', { name: 'Nuevo cliente', exact: false }).click();
  await page.getByLabel('Nombres y apellidos *', { exact: true }).fill(name);
  await page.getByLabel('Documento *', { exact: true }).fill(stamp);
  await page.getByLabel('Teléfono *', { exact: true }).fill('900000099');
  await page.getByLabel('Correo electrónico', { exact: true }).fill('e2e@example.com');
  await page.getByRole('button', { name: 'Guardar cliente' }).click();
  await expect(page.getByRole('status')).toContainText('guardado');
  await page.getByRole('link', { name: 'Vehículos e historial', exact: false }).click();
  await page.getByRole('button', { name: 'Nuevo vehículo', exact: false }).click();
  await page.getByLabel('Buscar propietario', { exact: true }).fill(stamp);
  await page.getByRole('button', { name: 'Buscar', exact: true }).last().click();
  await expect(page.locator('#clienteId option')).toHaveCount(2);
  await page
    .getByLabel('Cliente propietario *', { exact: true })
    .selectOption({ label: `${name} · ${stamp}` });
  await page.getByLabel('Placa *', { exact: true }).fill(plate);
  await page.getByLabel('Marca *', { exact: true }).fill('Toyota');
  await page.getByLabel('Modelo *', { exact: true }).fill('Corolla');
  await page.getByLabel('Año *', { exact: true }).fill('2020');
  await page.getByLabel('Kilometraje *', { exact: true }).fill('1000');
  await page.getByRole('button', { name: 'Guardar vehículo' }).click();
  await expect(page.getByRole('status')).toContainText('guardado');
  await page.getByLabel('Buscar vehículo', { exact: true }).fill(plate);
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await page.getByRole('link', { name: plate, exact: true }).click();
  await page.getByRole('link', { name: 'Nueva orden', exact: false }).click();
  await expect(page.getByRole('heading', { name: 'Nueva orden de servicio' })).toBeVisible();
  await page
    .getByLabel('Tipo de servicio *', { exact: true })
    .selectOption({ label: 'Mantenimiento preventivo' });
  await page
    .getByLabel('Mecánico asignado *', { exact: true })
    .selectOption({ label: 'Javier Pérez' });
  await page
    .getByLabel('Descripción del problema *', { exact: true })
    .fill('Mantenimiento preventivo y revisión integral de prueba E2E.');
  await page.getByLabel('Kilometraje *', { exact: true }).fill('1200');
  await page.getByLabel('Costo estimado (S/)', { exact: true }).fill('180');
  await page.screenshot({ path: resolve(evidence, 'E03-nueva-orden.png'), fullPage: true });
  await page.getByRole('button', { name: 'Registrar orden', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('registrada');
  const orderUrl = page.url().split('?')[0];
  const code = await page.locator('.page-heading h1').innerText();
  await page.screenshot({ path: resolve(evidence, 'E04-detalle-orden.png'), fullPage: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const mechanicPage = await context.newPage();
  await login(mechanicPage, 'mecanico01');
  await mechanicPage.getByLabel('Buscar orden', { exact: true }).fill(code);
  await mechanicPage.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(mechanicPage.locator('.order-card')).toHaveCount(1);
  await mechanicPage.locator('.order-card').click();
  await mechanicPage.getByRole('button', { name: 'Iniciar reparación', exact: true }).click();
  await expect(mechanicPage.locator('app-status')).toContainText('En reparación');
  await mechanicPage
    .getByLabel('Agregar observación', { exact: true })
    .fill('Se completó la inspección y el mantenimiento de prueba.');
  await mechanicPage.getByRole('button', { name: 'Agregar observación', exact: true }).click();
  await expect(mechanicPage.locator('.timeline')).toContainText('Javier Pérez');
  await mechanicPage.getByRole('button', { name: 'Marcar listo para entrega' }).click();
  await expect(mechanicPage.locator('app-status')).toContainText('Listo para entrega');
  await expect(mechanicPage.getByRole('button', { name: 'Confirmar entrega' })).toHaveCount(0);
  await mechanicPage.screenshot({
    path: resolve(evidence, 'E05-mecanico-listo.png'),
    fullPage: true,
  });
  await page
    .getByRole('button', { name: 'Actualizar orden', exact: true })
    .count()
    .then(async (n) => {
      if (n) await page.getByRole('button', { name: 'Actualizar orden', exact: true }).click();
    });
  // La navegación interna conserva la sesión en memoria y vuelve a consultar el recurso.
  await page.getByRole('link', { name: 'Órdenes de servicio', exact: true }).first().click();
  await page.goto('/login');
  await login(page);
  await page.getByLabel('Buscar orden', { exact: true }).fill(code);
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.locator('.order-card')).toHaveCount(1);
  await page.locator('.order-card').click();
  page.once('dialog', (d) => d.accept());
  await page.getByRole('button', { name: 'Confirmar entrega', exact: true }).click();
  await expect(page.locator('app-status')).toContainText('Entregado');
  await page.getByRole('link', { name: 'Ver historial', exact: true }).click();
  await expect(page.locator('table')).toContainText(code);
  await expect(page.locator('table')).toContainText('Entregado');
  await page.screenshot({ path: resolve(evidence, 'E06-historial-entrega.png'), fullPage: true });
  await context.close();
  expect(errors).toEqual([]);
});

test('administrador, búsqueda vacía, menú móvil y sesión en memoria', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await login(page, 'admin01');
  await expect(page.getByRole('button', { name: 'Abrir navegación' })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir navegación' }).click();
  await expect(page.getByRole('link', { name: 'Clientes', exact: false })).toBeVisible();
  await page.getByRole('link', { name: 'Clientes', exact: false }).click();
  await page.getByLabel('Buscar cliente', { exact: true }).fill('cliente-inexistente-xyz');
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.locator('table')).toContainText('No se encontraron');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBeTruthy();
  await page.screenshot({ path: resolve(evidence, 'E07-movil-clientes.png'), fullPage: true });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Accede a tu taller' })).toBeVisible();
});

test('sesión y errores de backend se muestran sin perder el formulario', async ({ page }) => {
  await login(page);
  await page.getByRole('link', { name: 'Nueva orden', exact: false }).click();
  await expect(page.getByRole('heading', { name: 'Nueva orden de servicio' })).toBeVisible();
  await page.getByLabel('Vehículo *', { exact: true }).selectOption({ index: 1 });
  await page.getByLabel('Tipo de servicio *', { exact: true }).selectOption({ index: 1 });
  await page.getByLabel('Mecánico asignado *', { exact: true }).selectOption({ index: 1 });
  await page
    .getByLabel('Descripción del problema *', { exact: true })
    .fill('Descripción conservada al fallar el servidor de prueba.');
  await page.route('**/api/ordenes', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          status: 409,
          contentType: 'application/json',
          body: JSON.stringify({
            status: 409,
            mensaje: 'El vehículo ya tiene una orden abierta',
            detalles: null,
          }),
        })
      : route.continue(),
  );
  await page.getByRole('button', { name: 'Registrar orden', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('ya tiene una orden');
  await expect(page.getByLabel('Descripción del problema *', { exact: true })).toHaveValue(
    'Descripción conservada al fallar el servidor de prueba.',
  );
  await page.screenshot({ path: resolve(evidence, 'E08-error-recuperable.png'), fullPage: true });
  await page.route('**/api/ordenes**', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ status: 401, mensaje: 'Sesión vencida', detalles: null }),
    }),
  );
  await page.getByRole('link', { name: 'Órdenes de servicio', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Accede a tu taller' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('sesión venció');
});
