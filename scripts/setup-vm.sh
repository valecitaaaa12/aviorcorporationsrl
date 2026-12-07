#!/usr/bin/env bash
# ============================================================
#  AVIOR Corporation SRL — Configuración de VM sin Ansible
#  Instala Docker, Git, firewall y VNC; despliega el stack.
#  Uso:
#    sudo PUBLIC_IP=... DOCKERHUB_USERNAME=... ./setup-vm.sh
# ============================================================
set -euo pipefail

DEPLOY_DIR="/opt/avior"
REPO_URL="${REPO_URL:-https://github.com/valecitaaaa12/aviorcorporationsrl.git}"
DOCKERHUB_USERNAME="${DOCKERHUB_USERNAME:-tinivalda}"
: "${POSTGRES_PASSWORD:?Define POSTGRES_PASSWORD como secreto (mínimo 16 caracteres)}"
: "${JWT_SECRET:?Define JWT_SECRET como secreto (mínimo 32 caracteres)}"
: "${VNC_PASSWORD:?Define VNC_PASSWORD como secreto (mínimo 8 caracteres)}"
(( ${#POSTGRES_PASSWORD} >= 16 )) || { echo "POSTGRES_PASSWORD debe tener al menos 16 caracteres" >&2; exit 1; }
(( ${#JWT_SECRET} >= 32 )) || { echo "JWT_SECRET debe tener al menos 32 caracteres" >&2; exit 1; }
(( ${#VNC_PASSWORD} >= 8 )) || { echo "VNC_PASSWORD debe tener al menos 8 caracteres" >&2; exit 1; }

export DEBIAN_FRONTEND=noninteractive

echo "==> Actualizando paquetes"
apt-get update -y
apt-get install -y git curl ufw iptables jq tigervnc-standalone-server docker-compose-plugin

echo "==> Instalando Docker"
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi

systemctl enable --now docker
usermod -aG docker ubuntu || true

echo "==> Configurando firewall (UFW)"
for port in 22 80 443; do
  ufw allow "${port}/tcp"
done
ufw --force enable

echo "==> Reglas explícitas de iptables"
for port in 22 80 443; do
  iptables -C INPUT -p tcp --dport "${port}" -j ACCEPT 2>/dev/null ||
    iptables -A INPUT -p tcp --dport "${port}" -j ACCEPT
done

echo "==> Configurando VNC"
mkdir -p /home/ubuntu/.vnc
echo "${VNC_PASSWORD}" | vncpasswd -f > /home/ubuntu/.vnc/passwd
chmod 600 /home/ubuntu/.vnc/passwd
chown -R ubuntu:ubuntu /home/ubuntu/.vnc

cat >/etc/systemd/system/vncserver.service <<'UNIT'
[Unit]
Description=TigerVNC server :1
After=network.target

[Service]
User=ubuntu
Type=forking
ExecStart=/usr/bin/vncserver :1 -localhost yes -SecurityTypes VncAuth -PasswordFile /home/ubuntu/.vnc/passwd -Geometry 1280x800
ExecStop=/usr/bin/vncserver -kill :1
Restart=on-failure

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable --now vncserver

echo "==> Desplegando AVIOR en ${DEPLOY_DIR}"
mkdir -p "${DEPLOY_DIR}"

if [ -d "${DEPLOY_DIR}/repo/.git" ]; then
  git -C "${DEPLOY_DIR}/repo" pull --ff-only
else
  git clone "${REPO_URL}" "${DEPLOY_DIR}/repo"
fi

cp "${DEPLOY_DIR}/repo/docker-compose.prod.yml" "${DEPLOY_DIR}/docker-compose.yml"

cat >"${DEPLOY_DIR}/.env" <<ENVFILE
DOCKERHUB_USERNAME=${DOCKERHUB_USERNAME}
POSTGRES_USER=postgres
POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
POSTGRES_DB=avior
JWT_SECRET=${JWT_SECRET}
ENVFILE
chmod 600 "${DEPLOY_DIR}/.env"

cd "${DEPLOY_DIR}"
if [ -n "${DOCKERHUB_TOKEN:-}" ]; then
  echo "${DOCKERHUB_TOKEN}" | docker login -u "${DOCKERHUB_USERNAME}" --password-stdin
fi

docker compose up -d --pull always

echo "==> AVIOR desplegado. HTTP: http://${PUBLIC_IP:-<IP_PUBLICA>}"
echo "==> VNC seguro: conéctate por túnel SSH a localhost:5901"
