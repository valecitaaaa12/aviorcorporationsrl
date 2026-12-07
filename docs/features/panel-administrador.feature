# language: es
# Feature: Panel del administrador
# Cubierto por: avior-react/e2e/dashboard.spec.js (Playwright)

Característica: Panel del administrador
  Como administrador de AVIOR
  Quiero gestionar la información académica
  Para operar la escuela de forma centralizada

  Antecedentes:
    Dado que inicié sesión como "admin@avior.edu.bo"

  Escenario: Ver los indicadores generales
    Entonces veo "Cursos activos"
    Y veo "Entregas pendientes"

  Escenario: Listar estudiantes con su carnet
    Cuando abro "Estudiantes"
    Entonces veo el encabezado "Estudiantes (n)"
    Y veo "Ana Condori" con el carnet "EST-001"

  Escenario: Listar instructores
    Cuando abro "Instructores"
    Entonces veo el encabezado "Instructores (n)"
    Y veo "Carlos Mamani"

  Escenario: Ver el catálogo de cursos
    Cuando abro "Cursos"
    Entonces veo el encabezado "Cursos (n)"
    Y veo "Servicio a Bordo" con código "TCP-101"

  Escenario: Ver inscripciones
    Cuando abro "Inscripciones"
    Entonces veo el encabezado "Inscripciones (n)"

  Escenario: Ver calificaciones
    Cuando abro "Calificaciones"
    Entonces veo el título "Calificaciones"
    Y veo la nota de "Ana Condori"

  Escenario: Ver reportes académicos
    Cuando abro "Reportes"
    Entonces veo "Estudiantes por carrera"
    Y veo "Asistencia promedio"

  Escenario: Ver anuncios publicados
    Cuando abro "Anuncios"
    Entonces veo el encabezado "Anuncios (n)"
    Y veo "Mantenimiento de simuladores de vuelo"

  Escenario: Gestionar los leads de preinscripción
    Cuando abro "Preinscripciones"
    Entonces veo la lista de solicitudes recibidas
    Y puedo filtrar por estado y cambiar el estado del lead
