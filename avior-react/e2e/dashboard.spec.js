import { test, expect } from '@playwright/test';

async function iniciarSesion(page, email, password) {
  await page.goto('/login');
  await page.locator('.login-form input[type="email"]').fill(email);
  await page.locator('.login-form input[type="password"]').fill(password);
  await page.getByRole('button', { name: /Ingresar al Sistema/i }).click();
  await page.waitForURL('**/dashboard');
}

test.describe('Panel del administrador', () => {
  test.beforeEach(async ({ page }) => {
    await iniciarSesion(page, 'admin@avior.edu.bo', 'admin123');
  });

  test('muestra los indicadores generales', async ({ page }) => {
    await expect(page.getByText('Cursos activos')).toBeVisible();
    await expect(page.getByText('Entregas pendientes').first()).toBeVisible();
  });

  test('lista los estudiantes con su carnet', async ({ page }) => {
    await page.getByRole('link', { name: 'Estudiantes' }).click();
    await expect(page.getByRole('heading', { name: /Estudiantes \(\d+\)/ })).toBeVisible();
    await expect(page.getByText('Ana Condori')).toBeVisible();
    await expect(page.getByText('EST-001')).toBeVisible();
  });

  test('lista los instructores registrados', async ({ page }) => {
    await page.getByRole('link', { name: 'Instructores' }).click();
    await expect(page.getByRole('heading', { name: /Instructores \(\d+\)/ })).toBeVisible();
    await expect(page.getByText('Carlos Mamani')).toBeVisible();
  });

  test('muestra el catálogo de cursos', async ({ page }) => {
    await page.getByRole('link', { name: 'Cursos' }).click();
    await expect(page.getByRole('heading', { name: /Cursos \(\d+\)/ })).toBeVisible();
    await expect(page.getByText('Servicio a Bordo')).toBeVisible();
    await expect(page.getByText('TCP-101')).toBeVisible();
  });

  test('muestra las inscripciones', async ({ page }) => {
    await page.getByRole('link', { name: 'Inscripciones' }).click();
    await expect(page.getByRole('heading', { name: /Inscripciones \(\d+\)/ })).toBeVisible();
  });

  test('muestra las calificaciones', async ({ page }) => {
    await page.getByRole('link', { name: 'Calificaciones' }).click();
    await expect(page.getByRole('heading', { level: 3, name: 'Calificaciones' })).toBeVisible();
    await expect(page.getByText('Ana Condori').first()).toBeVisible();
  });

  test('muestra los reportes académicos', async ({ page }) => {
    await page.getByRole('link', { name: 'Reportes' }).click();
    await expect(page.getByText('Estudiantes por carrera')).toBeVisible();
    await expect(page.getByText('Asistencia promedio').first()).toBeVisible();
  });

  test('muestra los anuncios publicados', async ({ page }) => {
    await page.getByRole('link', { name: 'Anuncios' }).click();
    await expect(page.getByRole('heading', { name: /Anuncios \(\d+\)/ })).toBeVisible();
    await expect(page.getByText('Mantenimiento de simuladores de vuelo')).toBeVisible();
  });
});

test.describe('Panel del estudiante', () => {
  test.beforeEach(async ({ page }) => {
    await iniciarSesion(page, 'acondori@avior.edu.bo', 'est123');
  });

  test('lista sus cursos inscritos', async ({ page }) => {
    await page.getByRole('link', { name: 'Mis Cursos' }).click();
    await expect(page.getByRole('heading', { name: /Mis cursos \(\d+\)/ })).toBeVisible();
  });

  test('muestra sus calificaciones', async ({ page }) => {
    await page.getByRole('link', { name: 'Mis Notas' }).click();
    await expect(page.getByRole('heading', { name: 'Mis calificaciones' })).toBeVisible();
    await expect(page.getByText('Promedio general')).toBeVisible();
  });

  test('muestra su asistencia por curso', async ({ page }) => {
    await page.getByRole('link', { name: 'Mi Asistencia' }).click();
    await expect(page.getByRole('heading', { name: 'Mi asistencia por curso' })).toBeVisible();
  });

  test('muestra las tareas pendientes y publicadas', async ({ page }) => {
    await page.getByRole('link', { name: 'Tareas Pendientes' }).click();
    await expect(page.getByRole('heading', { name: /Tareas pendientes y publicadas/ })).toBeVisible();
  });

  test('muestra sus entregas', async ({ page }) => {
    await page.getByRole('link', { name: 'Mis Entregas' }).click();
    await expect(page.getByRole('heading', { name: /Mis entregas/ })).toBeVisible();
  });
});
