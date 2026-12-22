#!/usr/bin/env bash
# Install the PitBoss mesh heartbeat agent on an Oracle Cloud VPS
# (Ubuntu/Debian or Oracle Linux/RHEL). Run as root on each of the 4 nodes:
#
#   sudo NODE_ID=oracle-core-1 NODE_ROLE=core NODE_REGION=uk-london-1 \
#     NODE_NAME="Oracle Core 1" PITBOSS_HEARTBEAT_SECRET='...' \
#     bash oracle-mesh-setup.sh
#
# Optional:
#   REPO_URL=https://github.com/TruthExperience/rise-os.git
#   APP_DIR=/opt/rise-os
#   NODE_PUBLIC_IP=203.0.113.10
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
  echo "Run as root (sudo)." >&2
  exit 1
fi
if [ -z "${NODE_ID:-}" ] || [ -z "${PITBOSS_HEARTBEAT_SECRET:-}" ]; then
  echo "NODE_ID and PITBOSS_HEARTBEAT_SECRET are required." >&2
  exit 1
fi

NODE_ROLE="${NODE_ROLE:-edge}"
NODE_NAME="${NODE_NAME:-$NODE_ID}"
NODE_REGION="${NODE_REGION:-}"
REPO_URL="${REPO_URL:-https://github.com/TruthExperience/rise-os.git}"
APP_DIR="${APP_DIR:-/opt/rise-os}"
HEARTBEAT_URL="${PITBOSS_HEARTBEAT_URL:-https://rise-os-gules.vercel.app/api/pitboss/infra/heartbeat}"

if command -v apt-get >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -y
  apt-get install -y --no-install-recommends curl ca-certificates git
  if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -lt 20 ]; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
  fi
elif command -v dnf >/dev/null 2>&1 || command -v yum >/dev/null 2>&1; then
  PKG="$(command -v dnf >/dev/null 2>&1 && echo dnf || echo yum)"
  "$PKG" install -y curl ca-certificates git
  if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -lt 20 ]; then
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
    "$PKG" install -y nodejs
  fi
else
  echo "Unsupported Linux distribution: install curl, git and Node 20+ manually." >&2
  exit 1
fi

if ! id -u pitboss >/dev/null 2>&1; then
  NOLOGIN="$(command -v nologin || echo /sbin/nologin)"
  useradd --system --create-home --shell "$NOLOGIN" pitboss
fi

if [ ! -d "$APP_DIR/.git" ]; then
  mkdir -p "$APP_DIR"
  git clone --depth 1 "$REPO_URL" "$APP_DIR"
fi
chown -R pitboss:pitboss "$APP_DIR"

PUBLIC_IP="${NODE_PUBLIC_IP:-$(curl -fsS --max-time 5 https://api.ipify.org 2>/dev/null || true)}"

umask 077
cat > /etc/pitboss-mesh.env <<EOF
NODE_ID=$NODE_ID
NODE_NAME=$NODE_NAME
NODE_ROLE=$NODE_ROLE
NODE_REGION=$NODE_REGION
NODE_PUBLIC_IP=$PUBLIC_IP
PITBOSS_HEARTBEAT_SECRET=$PITBOSS_HEARTBEAT_SECRET
PITBOSS_HEARTBEAT_URL=$HEARTBEAT_URL
HEARTBEAT_INTERVAL_MS=30000
EOF
chmod 600 /etc/pitboss-mesh.env
umask 022

if [ "$NODE_ROLE" = "edge" ] && command -v firewall-cmd >/dev/null 2>&1 && firewall-cmd --state >/dev/null 2>&1; then
  firewall-cmd --permanent --add-port=20777/udp --add-port=20778/udp --add-port=30000-39999/udp
  firewall-cmd --reload
fi

install -m 644 "$APP_DIR/scripts/oracle-mesh-agent.service" /etc/systemd/system/pitboss-mesh-agent.service
systemctl daemon-reload
systemctl enable --now pitboss-mesh-agent

sleep 2
systemctl --no-pager --full status pitboss-mesh-agent | head -n 12
echo "Mesh agent installed for $NODE_ID ($NODE_ROLE). Check $HEARTBEAT_URL via /api/pitboss/infra/health."
