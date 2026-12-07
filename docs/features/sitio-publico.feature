# language: es
# Feature: Sitio institucional público de AVIOR Corporation
# Cubierto por: avior-react/e2e/public.spec.js (Playwright)

Característica: Sitio institucional público
  Como visitante
  Quiero recorrer la información de la escuela
  Para decidir mi formación aeronáutica

  Escenario: Página de inicio con hero y carreras
    Cuando abro "/"
    Entonces veo el título "Forma tu carrera en el mundo de la aviación"
    Y veo el botón "Ver Carreras"

  Escenario: Navegar a carreras desde el navbar
    Dado que estoy en la página de inicio
    Cuando pulso el enlace "Carreras"
    Entonces la URL contiene "/carreras"
    Y veo "Tripulante de Cabina de Pasajeros"

  Escenario: Listar los tres programas académicos
    Cuando abro "/carreras"
    Entonces veo "Piloto Civil Comercial"
    Y veo "Tripulante de Cabina de Pasajeros"
    Y veo "Despachador de Vuelo"

  Escenario: Cambiar de sede
    Cuando abro "/sedes"
    Y pulso la pestaña "Cochabamba"
    Entonces el detalle muestra "Cochabamba"

  Escenario: Mostrar las cuatro sedes
    Cuando abro "/sedes"
    Entonces existen 4 pestañas de sede
    Y corresponden a La Paz, Cochabamba, Tarija y Sucre

  Escenario: Presentar misión y visión
    Cuando abro "/nosotros"
    Entonces veo la sección "Misión"
    Y veo la sección "Visión"

  Escenario: Preinscripción desde el formulario de contacto
    Cuando abro "/contacto"
    Y completo nombre, teléfono, correo, carrera y sede
    Y acepto el consentimiento de tratamiento de datos
    Y pulso "Enviar solicitud"
    Entonces veo el mensaje "Solicitud enviada"
    Y se ofrece el contacto por WhatsApp de la sede elegida

  Escenario: Validar campos obligatorios de preinscripción
    Cuando abro "/contacto"
    Y pulso "Enviar solicitud" sin completar los campos
    Entonces veo los errores de nombre, correo, carrera, sede y consentimiento
    Y no se envía la solicitud

  Escenario: Ruta inexistente
    Cuando abro "/ruta-que-no-existe"
    Entonces veo la página "Página no encontrada"
    Y veo el código "404"
