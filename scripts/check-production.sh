#!/usr/bin/env bash
# ============================================================
#  AVIOR — verificación de producción y DNS
#  Uso:
#    bash scripts/check-production.sh
#    IP=147.15.104.68 HOST=147.15.104.68.sslip.io DOMAIN=avior.com.bo \
#      bash scripts/check-production.sh
# ============================================================
set -uo pipefail

IP="${IP:-147.15.104.68}"
HOST="${HOST:-147.15.104.68.sslip.io}"
DOMAIN="${DOMAIN:-avior.com.bo}"
fail=0

check_http() {
  local name="$1" url="$2"
  local code
  code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 "$url" 2>/dev/null || echo "000")
  if [ "$code" = "200" ]; then
    printf 'OK    %-22s %s (HTTP %s)\n' "$name" "$url" "$code"
  else
    printf 'FALLA %-22s %s (HTTP %s)\n' "$name" "$url" "$code"
    fail=1
  fi
}

echo "== AVIOR producción =="
check_http "Sitio por IP" "http://${IP}/"
check_http "API por IP" "http://${IP}/api/health"
check_http "Sitio por hostname" "http://${HOST}/"
check_http "API por hostname" "http://${HOST}/api/health"

echo
echo "== Salud de la API =="
curl -sS --max-time 20 "http://${IP}/api/health" || fail=1
echo

echo
echo "== DNS del dominio =="
if getent hosts "$DOMAIN" >/dev/null 2>&1; then
  echo "OK    ${DOMAIN} resuelve:"
  getent hosts "$DOMAIN"
else
  echo "PENDIENTE ${DOMAIN} no resuelve todavía."
  echo "         Verifique el registro y la delegación en NIC Bolivia (docs/DOMINIO.md)."
fi

echo
if [ "$fail" -eq 0 ]; then
  echo "Resultado: servicios HTTP operativos."
else
  echo "Resultado: hay comprobaciones HTTP fallidas." >&2
fi
exit "$fail"
