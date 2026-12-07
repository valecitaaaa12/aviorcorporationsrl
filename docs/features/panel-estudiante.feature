# language: es
# Feature: Panel del estudiante
# Cubierto por: avior-react/e2e/dashboard.spec.js (Playwright)

Característica: Panel del estudiante
  Como estudiante de AVIOR
  Quiero consultar mi avance académico
  Para organizar mis estudios

  Antecedentes:
    Dado que inicié sesión como "acondori@avior.edu.bo"

  Escenario: Listar mis cursos inscritos
    Cuando abro "Mis Cursos"
    Entonces veo el encabezado "Mis cursos (n)"

  Escenario: Consultar mis calificaciones
    Cuando abro "Mis Notas"
    Entonces veo el título "Mis calificaciones"
    Y veo "Promedio general"

  Escenario: Consultar mi asistencia
    Cuando abro "Mi Asistencia"
    Entonces veo el título "Mi asistencia por curso"

  Escenario: Ver tareas pendientes y publicadas
    Cuando abro "Tareas Pendientes"
    Entonces veo el título "Tareas pendientes y publicadas"

  Escenario: Ver mis entregas
    Cuando abro "Mis Entregas"
    Entonces veo el título "Mis entregas"
