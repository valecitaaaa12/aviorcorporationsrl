import { describe, test, expect } from 'vitest';
import {
  initials,
  getNextId,
  statusClass,
  asistenciaColor,
  today,
  fechaCorta,
  rolLabel,
  calcPromedio,
} from '../../src/utils/helpers.js';

describe('initials', () => {
  test('toma las iniciales de un nombre completo', () => {
    expect(initials('Ana Condori')).toBe('AC');
  });

  test('limita a dos caracteres', () => {
    expect(initials('Juan Carlos Mamani')).toBe('JC');
  });

  test('tolera cadena vacía', () => {
    expect(initials('')).toBe('');
  });
});

describe('getNextId', () => {
  test('devuelve 1 para una lista vacía', () => {
    expect(getNextId([])).toBe(1);
  });

  test('devuelve el máximo id más uno', () => {
    expect(getNextId([{ id: 3 }, { id: 7 }, { id: 5 }])).toBe(8);
  });
});

describe('statusClass', () => {
  test('marca los estados positivos como ok', () => {
    expect(statusClass('activo')).toBe('ok');
    expect(statusClass('aprobado')).toBe('ok');
  });

  test('marca los pendientes como advertencia', () => {
    expect(statusClass('pendiente')).toBe('warn');
  });

  test('devuelve vacío para estados desconocidos', () => {
    expect(statusClass('otro')).toBe('');
  });
});

describe('asistenciaColor', () => {
  test('usa verde desde 75 %', () => {
    expect(asistenciaColor(75)).toContain('verde');
  });

  test('usa ámbar entre 60 % y 74 %', () => {
    expect(asistenciaColor(64)).toContain('ambar');
  });

  test('usa rojo por debajo de 60 %', () => {
    expect(asistenciaColor(59)).toContain('rojo');
  });
});

describe('today', () => {
  test('devuelve una fecha ISO YYYY-MM-DD', () => {
    expect(today()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('fechaCorta', () => {
  test('convierte ISO a DD/MM/YYYY', () => {
    expect(fechaCorta('2026-06-15')).toBe('15/06/2026');
  });

  test('devuelve un guion sin fecha', () => {
    expect(fechaCorta('')).toBe('—');
  });
});

describe('rolLabel', () => {
  test('traduce los roles del sistema', () => {
    expect(rolLabel('admin')).toBe('Administrador');
    expect(rolLabel('instructor')).toBe('Instructor');
    expect(rolLabel('estudiante')).toBe('Estudiante');
  });

  test('devuelve el rol original si no lo conoce', () => {
    expect(rolLabel('auditor')).toBe('auditor');
  });
});

describe('calcPromedio', () => {
  test('promedia tres notas con un decimal', () => {
    expect(calcPromedio(75, 82, 78)).toBe(78.3);
  });

  test('acepta notas como texto', () => {
    expect(calcPromedio('70', '80', '90')).toBe(80);
  });

  test('devuelve null con valores no numéricos', () => {
    expect(calcPromedio('a', 80, 90)).toBeNull();
  });
});
