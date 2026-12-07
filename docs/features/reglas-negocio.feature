# language: es
# Feature: Reglas de negocio y validaciones
# Cubierto por: backend/tests/unit/*.test.js y avior-react/tests/unit/*.test.js

Característica: Reglas de negocio y validaciones
  Como sistema académico
  Quiero validar los datos y cálculos
  Para garantizar información consistente

  Escenario: Calcular el promedio ponderado
    Dado parcial 1 = 80, parcial 2 = 90 y final = 70
    Cuando calculo el promedio
    Entonces el resultado es 80.0
    Y el estado es "Aprobado" si el promedio es mayor o igual a 51

  Escenario: Validar correo electrónico
    Cuando valido "usuario@avior.edu.bo"
    Entonces el correo es válido
    Y cuando valido "usuario-sin-arroba" entonces es inválido

  Escenario: Validar cédula o carnet
    Cuando valido un carnet con formato permitido
    Entonces la validación es correcta
    Y un carnet vacío es rechazado

  Escenario: Firmar y verificar JWT
    Dado un usuario autenticado
    Cuando genero un token con expiración de 8 horas
    Entonces el token contiene id y rol
    Y un token alterado es rechazado

  Escenario: Cifrar contraseñas con bcrypt
    Cuando registro una contraseña
    Entonces se almacena un hash bcrypt
    Y la contraseña en texto plano nunca se guarda

  Escenario: Formatear fechas y montos
    Cuando formateo una fecha ISO
    Entonces se muestra en formato local es-BO
    Y los montos se muestran con dos decimales
