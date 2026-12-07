# language: es
# Feature: Autenticación del Sistema Académico AVIOR
# Cubierto por: avior-react/e2e/auth.spec.js (Playwright)

Característica: Autenticación del Sistema Académico
  Como usuario de AVIOR
  Quiero iniciar sesión con mi rol
  Para acceder a las funciones que me corresponden

  Antecedentes:
    Dado que el usuario abre la página "/login"

  Escenario: Mostrar las cuentas de demostración
    Entonces veo las cuentas de Administrador, Instructor y Estudiante
    Y veo el botón "Ingresar al Sistema"

  Escenario: Completar credenciales con un botón de demostración
    Cuando pulso el botón de la cuenta de Administrador
    Entonces los campos de correo y contraseña quedan completados
    Y el foco está listo para ingresar

  Escenario: Rechazar credenciales incorrectas
    Cuando ingreso un correo no registrado y una contraseña incorrecta
    Y pulso "Ingresar al Sistema"
    Entonces veo un mensaje de error de credenciales
    Y permanezco en la página de login

  Escenario: El administrador inicia sesión
    Cuando ingreso "admin@avior.edu.bo" con la contraseña "admin123"
    Entonces soy redirigido a "/dashboard"
    Y veo el panel del administrador con sus indicadores

  Escenario: El instructor inicia sesión
    Cuando ingreso "cmamani@avior.edu.bo" con la contraseña "inst123"
    Entonces soy redirigido a "/dashboard"
    Y veo el módulo "Mis Materias"

  Escenario: El estudiante inicia sesión
    Cuando ingreso "acondori@avior.edu.bo" con la contraseña "est123"
    Entonces soy redirigido a "/dashboard"
    Y veo el módulo "Mis Cursos"

  Escenario: Cerrar sesión
    Dado que inicié sesión como administrador
    Cuando pulso "Cerrar sesión"
    Entonces regreso a la página "/login"
    Y la sesión local queda eliminada

  Escenario: Proteger el dashboard sin sesión
    Dado que no tengo sesión iniciada
    Cuando abro "/dashboard"
    Entonces soy redirigido a "/login"
