import { test, expect } from '@playwright/test';

test.describe('Sitio institucional AVIOR', () => {
  test('la página de inicio muestra el hero y las carreras', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Forma tu carrera');
    await expect(page.getByRole('link', { name: 'Ver Carreras' })).toBeVisible();
  });

  test('el navbar navega a la página de carreras', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /^Carreras/ }).first().click();
    await expect(page).toHaveURL(/\/carreras/);
    await expect(page.getByText('Tripulante de Cabina de Pasajeros').first()).toBeVisible();
  });

  test('la página de carreras lista los tres programas', async ({ page }) => {
    await page.goto('/carreras');
    const main = page.locator('main');
    await expect(main.getByText('Piloto Civil Comercial').first()).toBeVisible();
    await expect(main.getByText('Tripulante de Cabina de Pasajeros').first()).toBeVisible();
    await expect(main.getByText('Despachador de Vuelo').first()).toBeVisible();
  });

  test('la página de sedes permite cambiar de ciudad', async ({ page }) => {
    await page.goto('/sedes');
    await page.getByRole('button', { name: /Cochabamba/ }).click();
    await expect(page.locator('.sede-detalle-head h2')).toHaveText('Cochabamba');
  });

  test('la página de sedes muestra las cuatro ciudades', async ({ page }) => {
    await page.goto('/sedes');
    const tabs = page.locator('.sede-tab');
    await expect(tabs).toHaveCount(4);
  });

  test('la página Conócenos presenta la misión y visión', async ({ page }) => {
    await page.goto('/nosotros');
    await expect(page.getByText('Misión').first()).toBeVisible();
    await expect(page.getByText('Visión').first()).toBeVisible();
  });

  test('el formulario de contacto confirma el envío', async ({ page }) => {
    await page.goto('/contacto');
    await page.locator('input[name="nombre"]').fill('Estudiante de Prueba');
    await page.locator('input[name="telefono"]').fill('+591 70000000');
    await page.locator('input[name="email"]').fill('prueba@avior.edu.bo');
    await page.locator('select[name="carrera"]').selectOption({ label: 'Tripulante de Cabina (TCP)' });
    await page.locator('select[name="sede"]').selectOption({ label: 'La Paz' });
    await page.locator('textarea[name="mensaje"]').fill('Deseo información sobre la carrera de piloto.');
    await page.locator('input[name="consentimiento"]').check();
    await page.getByRole('button', { name: /Enviar solicitud/i }).click();
    await expect(page.getByText(/Solicitud enviada/i)).toBeVisible();
  });

  test('una ruta inexistente muestra la página 404', async ({ page }) => {
    await page.goto('/ruta-que-no-existe');
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
    await expect(page.getByText('404').first()).toBeVisible();
  });
});
