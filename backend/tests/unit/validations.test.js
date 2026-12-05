/* ============================================================
   Tests unitarios — Validaciones de dominio (backend)
   ============================================================ */

const {
  isEmail,
  isIsoDate,
  isNumberInRange,
  validateLogin,
  validateUsuario,
  validateCurso,
  validateInscripcion,
  validateNota,
  validateTarea,
  validateEntrega,
  validateAnuncio,
  validateAsistencia,
  validateRegistro,
  validateLicencia,
} = require('../../src/utils/validations');

describe('Utilidades de validación', () => {
  test('acepta un correo institucional válido', () => {
    expect(isEmail('admin@avior.edu.bo')).toBe(true);
  });

  test('rechaza un correo sin dominio', () => {
    expect(isEmail('admin@')).toBe(false);
  });

  test('rechaza un correo que no es texto', () => {
    expect(isEmail(null)).toBe(false);
  });

  test('acepta fechas ISO correctas', () => {
    expect(isIsoDate('2026-06-15')).toBe(true);
  });

  test('rechaza fechas con formato incorrecto', () => {
    expect(isIsoDate('15/06/2026')).toBe(false);
  });

  test('valida números dentro de rango', () => {
    expect(isNumberInRange(75, 0, 100)).toBe(true);
    expect(isNumberInRange(101, 0, 100)).toBe(false);
    expect(isNumberInRange('abc', 0, 100)).toBe(false);
  });
});

describe('validateLogin', () => {
  test('acepta credenciales válidas', () => {
    expect(validateLogin({ email: 'admin@avior.edu.bo', password: 'admin123' })).toEqual([]);
  });

  test('rechaza contraseña demasiado corta', () => {
    expect(validateLogin({ email: 'admin@avior.edu.bo', password: '123' }).length).toBe(1);
  });

  test('rechaza correo inválido', () => {
    expect(validateLogin({ email: 'no-es-correo', password: 'admin123' }).length).toBe(1);
  });
});

describe('validateUsuario', () => {
  test('acepta un estudiante completo', () => {
    const errors = validateUsuario({
      nombre: 'Ana Condori', email: 'ana@avior.edu.bo', password: 'est123',
      rol: 'estudiante', estado: 'activo', carrera: 'TCP', sede: 'La Paz',
    }, 'create');
    expect(errors).toEqual([]);
  });

  test('rechaza nombre demasiado corto', () => {
    const errors = validateUsuario({ nombre: 'Al', email: 'a@b.bo', password: 'secreto1', rol: 'admin' }, 'create');
    expect(errors.some((e) => e.includes('nombre'))).toBe(true);
  });

  test('rechaza rol inexistente', () => {
    const errors = validateUsuario({ nombre: 'Admin', email: 'a@b.bo', password: 'secreto1', rol: 'superadmin' }, 'create');
    expect(errors.some((e) => e.includes('rol'))).toBe(true);
  });

  test('exige contraseña al crear', () => {
    const errors = validateUsuario({ nombre: 'Admin', email: 'a@b.bo', rol: 'admin' }, 'create');
    expect(errors.some((e) => e.includes('contraseña'))).toBe(true);
  });

  test('permite editar sin cambiar contraseña', () => {
    const errors = validateUsuario({ nombre: 'Admin General', email: 'a@b.bo' }, 'update');
    expect(errors).toEqual([]);
  });
});

describe('validateCurso', () => {
  test('acepta un curso correcto', () => {
    expect(validateCurso({ codigo: 'TCP-101', nombre: 'Servicio a Bordo', creditos: 4, estado: 'activo' })).toEqual([]);
  });

  test('rechaza créditos fuera de rango', () => {
    expect(validateCurso({ codigo: 'TCP-101', nombre: 'Servicio a Bordo', creditos: 44 }).length).toBe(1);
  });
});

describe('validateInscripcion', () => {
  test('acepta una inscripción válida', () => {
    expect(validateInscripcion({ estudiante_id: 5, curso_id: 1, fecha: '2026-03-01' })).toEqual([]);
  });

  test('rechaza estudiante inválido', () => {
    expect(validateInscripcion({ estudiante_id: 'x', curso_id: 1 }).length).toBe(1);
  });
});

describe('validateNota', () => {
  test('acepta notas dentro de rango', () => {
    expect(validateNota({ estudiante_id: 5, curso_id: 1, parcial1: 70, parcial2: 80, final: 90 })).toEqual([]);
  });

  test('rechaza notas mayores a 100', () => {
    expect(validateNota({ estudiante_id: 5, curso_id: 1, parcial1: 120, parcial2: 80, final: 90 }).length).toBe(1);
  });

  test('rechaza promedio inválido', () => {
    expect(validateNota({ promedio: 101 }, 'update').length).toBe(1);
  });
});

describe('validateTarea', () => {
  test('acepta una tarea válida', () => {
    expect(validateTarea({ curso_id: 1, titulo: 'Práctica de vuelo', puntos: 100, fecha_limite: '2026-07-10' })).toEqual([]);
  });

  test('rechaza fecha límite con formato incorrecto', () => {
    expect(validateTarea({ curso_id: 1, titulo: 'Práctica de vuelo', fecha_limite: '10-07-2026' }).length).toBe(1);
  });

  test('rechaza tipo desconocido', () => {
    expect(validateTarea({ curso_id: 1, titulo: 'Práctica de vuelo', tipo: 'exposicion' }).length).toBe(1);
  });
});

describe('validateEntrega', () => {
  test('acepta una entrega válida', () => {
    expect(validateEntrega({ tarea_id: 1, estudiante_id: 5, estado: 'pendiente' })).toEqual([]);
  });

  test('rechaza nota de entrega fuera de rango', () => {
    expect(validateEntrega({ tarea_id: 1, estudiante_id: 5, nota: 150 }).length).toBe(1);
  });
});

describe('validateAnuncio', () => {
  test('acepta un anuncio válido', () => {
    expect(validateAnuncio({ titulo: 'Inicio de clases', contenido: 'El período inicia el 4 de agosto.', tipo: 'academico' })).toEqual([]);
  });

  test('rechaza contenido demasiado corto', () => {
    expect(validateAnuncio({ titulo: 'Inicio de clases', contenido: 'Hola' }).length).toBe(1);
  });
});

describe('validateAsistencia', () => {
  test('acepta un registro de asistencia válido', () => {
    expect(validateAsistencia({ estudiante_id: 5, curso_id: 1, total_clases: 20, asistidas: 18, porcentaje: 90 })).toEqual([]);
  });

  test('rechaza porcentaje mayor a 100', () => {
    expect(validateAsistencia({ estudiante_id: 5, curso_id: 1, porcentaje: 120 }).length).toBe(1);
  });
});

describe('validateRegistro', () => {
  test('acepta un registro de sesión válido', () => {
    expect(validateRegistro({ curso_id: 1, fecha: '2026-06-02', sesion: 'Clase 1', detalle: [] })).toEqual([]);
  });

  test('rechaza detalle que no es lista', () => {
    expect(validateRegistro({ curso_id: 1, fecha: '2026-06-02', detalle: 'nada' }).length).toBe(1);
  });
});

describe('validateLicencia', () => {
  test('acepta una licencia válida', () => {
    expect(validateLicencia({
      estudiante_id: 5, curso_id: 1, fecha_inicio: '2026-06-10',
      fecha_fin: '2026-06-11', motivo: 'Cita médica programada',
    })).toEqual([]);
  });

  test('rechaza fecha de fin anterior al inicio', () => {
    const errors = validateLicencia({
      estudiante_id: 5, curso_id: 1, fecha_inicio: '2026-06-12',
      fecha_fin: '2026-06-10', motivo: 'Cita médica programada',
    });
    expect(errors.some((e) => e.includes('anterior'))).toBe(true);
  });

  test('rechaza estado de licencia desconocido', () => {
    expect(validateLicencia({ estado: 'en-revision' }, 'update').length).toBe(1);
  });
});
