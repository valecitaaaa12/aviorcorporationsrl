# language: es
# Feature: API REST académica
# Cubierto por: backend/tests/integration/api.test.js y db.integration.test.js

Característica: API REST académica
  Como cliente del sistema
  Quiero consumir los endpoints protegidos
  Para operar los módulos académicos

  Escenario: Health check público
    Cuando hago GET "/api/health"
    Entonces recibo HTTP 200
    Y el cuerpo indica "avior-academico-api"

  Escenario: Login con credenciales válidas
    Cuando hago POST "/api/auth/login" con el administrador
    Entonces recibo HTTP 200
    Y recibo un token JWT válido

  Escenario: Rechazo de credenciales inválidas
    Cuando hago POST "/api/auth/login" con una contraseña incorrecta
    Entonces recibo HTTP 401

  Escenario: Acceso sin token
    Cuando hago GET "/api/usuarios" sin cabecera Authorization
    Entonces recibo HTTP 401

  Escenario: Control de acceso por rol
    Dado un token de estudiante
    Cuando hago POST "/api/usuarios"
    Entonces recibo HTTP 403

  Escenario: Bootstrap de datos autenticado
    Dado un token de administrador
    Cuando hago GET "/api/db"
    Entonces recibo HTTP 200
    Y el cuerpo contiene usuarios, cursos y notas

  Escenario: Preinscripción pública
    Cuando hago POST "/api/preinscripcion" con nombre, correo, carrera y sede
    Entonces recibo HTTP 201
    Y recibo una URL de WhatsApp para la sede elegida

  Escenario: Listado de preinscripciones solo para administrador
    Dado un token de administrador
    Cuando hago GET "/api/preinscripcion"
    Entonces recibo HTTP 200 con la lista de leads

  Escenario: Recuperación de contraseña
    Cuando hago POST "/api/auth/forgot-password" con un correo registrado
    Entonces recibo HTTP 200
    Y se genera un token de recuperación con expiración de una hora
