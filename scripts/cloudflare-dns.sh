#!/usr/bin/env bash
# ============================================================
#  AVIOR Corporation SRL — Cloudflare DNS
#  Crea/actualiza el registro A del dominio hacia la IP pública
#  o lo elimina al destruir la infraestructura.
#
#  Uso:
#    PUBLIC_IP=203.0.113.10 ./cloudflare-dns.sh create
#    ./cloudflare-dns.sh delete
#
#  Variables requeridas:
#    CLOUDFLARE_API_TOKEN, CLOUDFLARE_ZONE_ID, CLOUDFLARE_RECORD_NAME
# ============================================================
set -euo pipefail

ACTION="${1:-create}"
API="https://api.cloudflare.com/client/v4"
TOKEN="${CLOUDFLARE_API_TOKEN:?Falta CLOUDFLARE_API_TOKEN}"
ZONE="${CLOUDFLARE_ZONE_ID:?Falta CLOUDFLARE_ZONE_ID}"
NAME="${CLOUDFLARE_RECORD_NAME:?Falta CLOUDFLARE_RECORD_NAME}"
PROXIED="${CLOUDFLARE_PROXIED:-true}"

auth=(-H "Authorization: Bearer ${TOKEN}" -H "Content-Type: application/json")

# Busca el registro A existente
RESPONSE=$(curl -fsS -G "${auth[@]}" \
  --data-urlencode "type=A" \
  --data-urlencode "name=${NAME}" \
  "${API}/zones/${ZONE}/dns_records")
if ! jq -e '.success == true' >/dev/null <<<"${RESPONSE}"; then
  echo "❌ Cloudflare rechazó la consulta del registro ${NAME}:" >&2
  jq -c '.errors // .' <<<"${RESPONSE}" >&2
  exit 1
fi
RECORD_ID=$(jq -r '.result[0].id // empty' <<<"${RESPONSE}")

if [ "${ACTION}" = "delete" ]; then
  if [ -z "${RECORD_ID}" ]; then
    echo "ℹ️  No existe registro A para ${NAME}; nada que eliminar."
    exit 0
  fi
  echo "==> Eliminando registro A ${NAME} (${RECORD_ID})"
  RESPONSE=$(curl -fsS -X DELETE "${auth[@]}" "${API}/zones/${ZONE}/dns_records/${RECORD_ID}")
  if ! jq -e '.success == true' >/dev/null <<<"${RESPONSE}"; then
    echo "❌ Cloudflare no confirmó la eliminación de ${NAME}:" >&2
    jq -c '.errors // .' <<<"${RESPONSE}" >&2
    exit 1
  fi
  echo "✅ Registro A ${NAME} eliminado."
  exit 0
fi

PUBLIC_IP="${PUBLIC_IP:?Falta PUBLIC_IP para crear el registro}"
BODY=$(jq -n \
  --arg type "A" \
  --arg name "${NAME}" \
  --arg content "${PUBLIC_IP}" \
  --argjson proxied "${PROXIED}" \
  '{type:$type, name:$name, content:$content, proxied:$proxied, ttl:1}')

if [ -n "${RECORD_ID}" ]; then
  echo "==> Actualizando registro A ${NAME} → ${PUBLIC_IP}"
  RESPONSE=$(curl -fsS -X PATCH "${auth[@]}" \
    --data "${BODY}" \
    "${API}/zones/${ZONE}/dns_records/${RECORD_ID}")
else
  echo "==> Creando registro A ${NAME} → ${PUBLIC_IP}"
  RESPONSE=$(curl -fsS -X POST "${auth[@]}" \
    --data "${BODY}" \
    "${API}/zones/${ZONE}/dns_records")
fi

if ! jq -e '.success == true' >/dev/null <<<"${RESPONSE}"; then
  echo "❌ Cloudflare no confirmó la escritura del registro ${NAME}:" >&2
  jq -c '.errors // .' <<<"${RESPONSE}" >&2
  exit 1
fi

echo "✅ Cloudflare configurado: ${NAME} → ${PUBLIC_IP}"
