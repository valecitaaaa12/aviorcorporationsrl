# Dominio `avior.com.bo` — estado y activación

## Estado verificado (7 de diciembre de 2026)

| Comprobación | Resultado |
| --- | --- |
| WHOIS oficial de NIC Bolivia (consulta del 6/12/2026) | **Nombre de dominio no registrado** |
| Resolución DNS pública (`8.8.8.8`, 7/12/2026) | `NXDOMAIN` |
| Zona en Cloudflare | Estado **pending**; registro `A` proxied hacia `147.15.104.68` |
| Nameservers asignados por Cloudflare | `aleena.ns.cloudflare.com`, `carmelo.ns.cloudflare.com`; aún no detectados por el registrador |
| Sitio por IP | `http://147.15.104.68` → HTTP 200 (7/12/2026) |
| API por IP | `http://147.15.104.68/api/health` → HTTP 200 (7/12/2026) |
| Sitio por hostname temporal | `http://147.15.104.68.sslip.io` → HTTP 200 (7/12/2026) |
| API por hostname temporal | `http://147.15.104.68.sslip.io/api/health` → HTTP 200 (7/12/2026) |
| Modo SSL/TLS de Cloudflare | Flexible; el certificado universal de borde aún no aparece porque la zona está pending |
| HTTPS público del dominio | No activo hasta registrar/delegar el dominio y emitir certificado |

El dominio **no está registrado** todavía. Por eso no existe una delegación
pendiente: primero hay que registrar `avior.com.bo` en NIC Bolivia y recién
después asignar los nameservers de Cloudflare.

## Cómo registrarlo y delegarlo

El registro debe hacerlo el titular legal de AVIOR o su representante autorizado,
desde su propia cuenta NIC Bolivia. La guía oficial de [registro](https://ayuda.nic.bo/contenido.php?codigo=lxyCI6xVM2IFM9cs8Hv7SXxlc1+8Xi/3oP0blN2IElQ4LDe5CwYOefndNREBsHUbca8H+exOKuZ8hbYkGe+a7TW8iK/bDXqu1SAF2SbAG3E9xP1aOdFiWmF9aWidHRxi)
y la de [administración de DNS](https://ayuda.nic.bo/contenido.php?codigo=itOafEBM4xmu0rPyhC9DKoCP9ChXRep/0xCZVlCjjU1KzBHMGHmDl/R4EbcuYL1UnseNSrl2NHeO8JKcK5qHMUsuphkUpoX4S7S0ppnuvUgIpb2drWnmEkWxlMoqMGfR)
describen estos pasos:

1. En [NIC Bolivia](https://nic.bo), crear la cuenta del contacto administrativo
   o ingresar con la cuenta existente. El sistema envía un código de seguridad
   de un solo uso al correo registrado; introducirlo para completar el acceso.
2. Ir a **Dominios → Registrar**, buscar `avior` y seleccionar `.com.bo`.
   Confirmar disponibilidad, elegir el periodo de registro y aceptar el contrato.
3. Registrar los datos del titular con la razón social legal exacta de AVIOR
   Corporation S.R.L. NIC Bolivia indica que ese campo no se puede cambiar una
   vez activado el dominio. Completar los datos de facturación y efectuar el
   pago desde la cuenta. NIC Bolivia publica **Bs 280 por año** para dominios
   de tercer nivel, categoría que incluye `.com.bo`.
4. En la zona ya creada de Cloudflare, confirmar los nameservers asignados:
   - `aleena.ns.cloudflare.com`
   - `carmelo.ns.cloudflare.com`
5. Después de activar el registro, volver a NIC Bolivia y abrir
   **Dominios → Administrar → Administración de DNS**. Añadir cada nameserver
   con **Introducir Nuevo DNS** y guardar con **Registrar Cambios**. Para estos
   nameservers externos, NIC Bolivia señala que la dirección IP es opcional.
6. NIC Bolivia indica que la delegación se procesa aproximadamente 20 minutos
   después de registrar los cambios; la caché de otros resolvers puede tardar
   más en actualizarse.
7. Verificar:

   ```bash
   nslookup avior.com.bo 8.8.8.8
   curl -I http://avior.com.bo
   curl https://avior.com.bo/api/health
   ```

8. Cuando el dominio resuelva y el origen tenga un certificado válido (por
   ejemplo, Let's Encrypt), cambiar Cloudflare SSL/TLS de **Flexible** a
   **Full (strict)**.

## Mientras tanto

- El sitio y la API están operativos por IP y por la URL temporal
  `http://147.15.104.68.sslip.io`.
- El pipeline `main.yml` mantiene sincronizado el registro `A` de la zona de
  Cloudflare en cada despliegue.
- La opción de destrucción elimina el registro DNS para no dejar recursos
  huérfanos.

## Costo y responsable

- **Costo publicado:** Bs 280 por año para dominios de tercer nivel; confirmar
  el importe vigente en el portal de [precios de NIC Bolivia](https://nic.bo/).
- **Responsable:** titular del dominio o la persona a quien delegue el acceso a
  la cuenta de NIC Bolivia. El registro requiere pago; por eso no puede
  completarse solo con las credenciales técnicas del proyecto.

## Fuentes oficiales

- NIC Bolivia. (2025, 25 de septiembre). *¿Cómo registro un nombre de dominio .bo?* [Centro de ayuda](https://ayuda.nic.bo/contenido.php?codigo=lxyCI6xVM2IFM9cs8Hv7SXxlc1+8Xi/3oP0blN2IElQ4LDe5CwYOefndNREBsHUbca8H+exOKuZ8hbYkGe+a7TW8iK/bDXqu1SAF2SbAG3E9xP1aOdFiWmF9aWidHRxi).
- NIC Bolivia. (2025, 4 de octubre). *¿Cómo registro o actualizo los DNS de mi nombre de dominio?* [Centro de ayuda](https://ayuda.nic.bo/contenido.php?codigo=itOafEBM4xmu0rPyhC9DKoCP9ChXRep/0xCZVlCjjU1KzBHMGHmDl/R4EbcuYL1UnseNSrl2NHeO8JKcK5qHMUsuphkUpoX4S7S0ppnuvUgIpb2drWnmEkWxlMoqMGfR).
- NIC Bolivia. (s. f.). *Precios de dominios .bo*. [https://nic.bo/](https://nic.bo/).
