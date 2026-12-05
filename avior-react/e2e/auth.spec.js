import { test, expect } from '@playwright/test';

const CUENTAS = {
  admin: { email: 'admin@avior.edu.bo', password: 'admin123', nombre: 'Admin' },
  instructor: { email: 'cmamani@avior.edu.bo', password: 'inst123', nombre: 'Carlos' },
  estudiante: { email: 'acondori@avior.edu.bo', password: 'est123', nombre: 'Ana' },
};

async function iniciarSesion(page, cuenta) {
  await page.goto('/login');
  await page.locator('.login-form input[type="email"]').fill(cuenta.email);
  await page.locator('.login-form input[type="password"]').fill(cuenta.password);
  await page.getByRole('button', { name: /Ingresar al Sistema/i }).click();
  await page.waitForURL('**/dashboard');
}

test.describe('Autenticación del Sistema Académico', () => {
  test('la pantalla de login muestra las cuentas demo', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByText('Cuentas de demostración')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Administrador' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Instructor' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Estudiante' })).toBeVisible();
  });

  test('el botón demo completa las credenciales', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Estudiante' }).click();
    await expect(page.locator('.login-form input[type="email"]')).toHaveValue('acondori@avior.edu.bo');
    await expect(page.locator('.login-form input[type="password"]')).toHaveValue('est123');
  });

  test('rechaza credenciales incorrectas', async ({ page }) => {
    await page.goto('/login');
    await page.locator('.login-form input[type="email"]').fill('admin@avior.edu.bo');
    await page.locator('.login-form input[type="password"]').fill('clave-incorrecta');
    await page.getByRole('button', { name: /Ingresar al Sistema/i }).click();
    await expect(page.getByText(/Credenciales incorrectas/i)).toBeVisible();
  });

  test('el administrador inicia sesión y ve su panel', async ({ page }) => {
    await iniciarSesion(page, CUENTAS.admin);
    await expect(page.getByRole('heading', { name: /Bienvenido, Admin/i })).toBeVisible();
    await expect(page.getByText('Panel del Sistema Académico AVIOR')).toBeVisible();
  });

  test('el instructor inicia sesión y ve sus materias', async ({ page }) => {
    await iniciarSesion(page, CUENTAS.instructor);
    await expect(page.getByRole('heading', { name: /Bienvenido, Carlos/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Mis Materias' })).toBeVisible();
  });

  test('el estudiante inicia sesión y ve sus cursos', async ({ page }) => {
    await iniciarSesion(page, CUENTAS.estudiante);
    await expect(page.getByRole('heading', { name: /Bienvenido, Ana/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Mis Cursos' })).toBeVisible();
  });

  test('cerrar sesión regresa al login', async ({ page }) => {
    await iniciarSesion(page, CUENTAS.admin);
    await page.getByRole('button', { name: /Cerrar sesión/i }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test('el acceso al dashboard sin sesión redirige al login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });
});
