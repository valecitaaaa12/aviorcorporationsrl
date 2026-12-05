/* ============================================================
   Tests unitarios — Cálculos académicos (backend)
   ============================================================ */

const {
  redondear,
  calcPromedio,
  estadoNota,
  porcentajeAsistencia,
  nivelAsistencia,
  promedioCurso,
  fechaCorta,
} = require('../../src/utils/calculations');

describe('redondear', () => {
  test('redondea a dos decimales por defecto', () => {
    expect(redondear(57.66666)).toBe(57.67);
  });

  test('respeta el número de decimales solicitado', () => {
    expect(redondear(57.66666, 1)).toBe(57.7);
  });

  test('funciona con negativos', () => {
    expect(redondear(-2.345, 2)).toBe(-2.35);
  });
});

describe('calcPromedio', () => {
  test('calcula el promedio de tres notas', () => {
    expect(calcPromedio(75, 82, 78)).toBe(78.3);
  });

  test('redondea a un decimal', () => {
    expect(calcPromedio(60, 55, 58)).toBe(57.7);
  });

  test('devuelve null con valores no numéricos', () => {
    expect(calcPromedio('a', 82, 78)).toBeNull();
  });

  test('acepta notas como texto numérico', () => {
    expect(calcPromedio('70', '80', '90')).toBe(80);
  });
});

describe('estadoNota', () => {
  test('aprueba con 51 o más', () => {
    expect(estadoNota(51)).toBe('aprobado');
  });

  test('reprueba por debajo de 51', () => {
    expect(estadoNota(50.9)).toBe('reprobado');
  });

  test('devuelve cadena vacía sin promedio', () => {
    expect(estadoNota(null)).toBe('');
  });
});

describe('porcentajeAsistencia', () => {
  test('calcula el porcentaje real', () => {
    expect(porcentajeAsistencia(18, 20)).toBe(90);
  });

  test('acota al 100 % como máximo', () => {
    expect(porcentajeAsistencia(25, 20)).toBe(100);
  });

  test('devuelve 0 cuando el total es 0', () => {
    expect(porcentajeAsistencia(5, 0)).toBe(0);
  });

  test('devuelve 0 con datos inválidos', () => {
    expect(porcentajeAsistencia('x', 20)).toBe(0);
  });
});

describe('nivelAsistencia', () => {
  test('considera ok desde 75 %', () => {
    expect(nivelAsistencia(75)).toBe('ok');
  });

  test('considera alerta entre 60 % y 74 %', () => {
    expect(nivelAsistencia(64)).toBe('alerta');
  });

  test('considera crítico por debajo de 60 %', () => {
    expect(nivelAsistencia(59.9)).toBe('critico');
  });

  test('devuelve sin-datos para valores inválidos', () => {
    expect(nivelAsistencia('x')).toBe('sin-datos');
  });
});

describe('promedioCurso', () => {
  test('promedia las notas del curso', () => {
    expect(promedioCurso([{ promedio: 78.3 }, { promedio: 90 }])).toBe(84.2);
  });

  test('acepta números directos', () => {
    expect(promedioCurso([80, 90])).toBe(85);
  });

  test('devuelve null con lista vacía', () => {
    expect(promedioCurso([])).toBeNull();
  });
});

describe('fechaCorta', () => {
  test('convierte ISO a DD/MM/YYYY', () => {
    expect(fechaCorta('2026-06-15')).toBe('15/06/2026');
  });

  test('devuelve guion cuando no hay fecha', () => {
    expect(fechaCorta('')).toBe('—');
  });
});
