# Dominio `avior.com.bo` — estado y activación

## Estado verificado (6 de diciembre de 2026)

| Comprobación | Resultado |
| --- | --- |
| `whois.nic.bo` para `avior.com.bo` | **Nombre de dominio no registrado** |
| Resolución DNS pública (`8.8.8.8`) | `NXDOMAIN` |
| Zona en Cloudflare | Creada, con registro `A` proxied hacia `147.15.104.68` |
| Nameservers asignados por Cloudflare | `aleena.ns.cloudflare.com`, `carmelo.ns.cloudflare.com` |
| Sitio por IP | `http://147.15.104.68` → HTTP 200 |
| API | `http://147.15.104.68/api/health` → `{"status":"ok"}` |
| URL temporal | `http://147.15.104.68.sslip.io` → HTTP 200 |

El dominio **no está registrado** todavía. Por eso no existe una delegación
pendiente: primero hay que registrar `avior.com.bo` en NIC Bolivia y recién
después asignar los nameservers de Cloudflare.

## Cómo activarlo (lo debe hacer el titular o quien tenga su cuenta)

1. Ingresar a <https://nic.bo> y crear una cuenta de usuario (o usar la existente).
2. Buscar `avior` con la extensión `.com.bo` y confirmar que está disponible.
3. Registrar el dominio por **1 año**. Precio oficial: **Bs 280/año**
   (equivalente aproximado a USD 40).
4. En los datos del dominio, configurar como servidores DNS:
   - `aleena.ns.cloudflare.com`
   - `carmelo.ns.cloudflare.com`
5. Guardar y esperar la propagación (normalmente entre 1 y 24 horas).
6. Verificar:

   ```bash
   nslookup avior.com.bo 8.8.8.8
   curl -I http://avior.com.bo
   curl https://avior.com.bo/api/health
   ```

7. En Cloudflare, cambiar el modo SSL/TLS de **Flexible** a **Full (strict)**
   cuando el origen tenga un certificado válido (por ejemplo, Let's Encrypt).

## Mientras tanto

- El sitio y la API están operativos por IP y por la URL temporal
  `http://147.15.104.68.sslip.io`.
- El pipeline `main.yml` mantiene sincronizado el registro `A` de la zona de
  Cloudflare en cada despliegue.
- La opción de destrucción elimina el registro DNS para no dejar recursos
  huérfanos.

## Costo y responsable

- **Costo:** Bs 280 por año (NIC Bolivia, tarifa 2026 para `.com.bo`).
- **Responsable:** titular del dominio o la persona a quien delegue el acceso a
  la cuenta de NIC Bolivia. El registro requiere pago; por eso no puede
  completarse solo con las credenciales técnicas del proyecto.
