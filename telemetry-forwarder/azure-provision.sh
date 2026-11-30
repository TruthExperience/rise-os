#!/usr/bin/env bash
# Provision the Azure free-tier VM for the PitBoss telemetry forwarder.
# Requires the Azure CLI, logged in (`az login`) and an active subscription.
#
#   ./telemetry-forwarder/azure-provision.sh
#
# Override any of these in the environment before running.
set -euo pipefail

RESOURCE_GROUP="${RESOURCE_GROUP:-rise-telemetry}"
LOCATION="${LOCATION:-eastus}"
VM_NAME="${VM_NAME:-pitboss-telemetry}"
VM_SIZE="${VM_SIZE:-Standard_B1s}"
ADMIN_USER="${ADMIN_USER:-pitboss}"
IMAGE="${IMAGE:-Ubuntu2204}"

az group create --name "$RESOURCE_GROUP" --location "$LOCATION" --output table

# --size Standard_B1s is the 12-month free allowance (750 h/month). If the subscription
# rejects it ("SkuNotAvailable" or quota), try another region or Standard_B2ats_v2.
az vm create \
  --resource-group "$RESOURCE_GROUP" \
  --name "$VM_NAME" \
  --image "$IMAGE" \
  --size "$VM_SIZE" \
  --admin-username "$ADMIN_USER" \
  --generate-ssh-keys \
  --public-ip-sku Standard \
  --output table

# Telemetry ingress: raw port, PC relay port, and the per-driver port range.
az vm open-port --resource-group "$RESOURCE_GROUP" --name "$VM_NAME" \
  --port 20777 --priority 1010 --protocol UDP --output table
az vm open-port --resource-group "$RESOURCE_GROUP" --name "$VM_NAME" \
  --port 20778 --priority 1020 --protocol UDP --output table
az vm open-port --resource-group "$RESOURCE_GROUP" --name "$VM_NAME" \
  --port 30000-39999 --priority 1030 --protocol UDP --output table

IP="$(az vm show --resource-group "$RESOURCE_GROUP" --name "$VM_NAME" \
  --show-details --query publicIps --output tsv)"

cat <<EOF

VM ready.

  public IP : $IP
  SSH       : ssh $ADMIN_USER@$IP

UDP open: 20777, 20778, 30000-39999 (NSG). Also allow them in the guest firewall; see
telemetry-forwarder/README.md, then install Node + tsx, write /etc/pitboss-telemetry.env
and enable the pitboss-telemetry systemd unit.

In F1: Settings -> Telemetry -> UDP Telemetry On, UDP Broadcast Off,
UDP IP Address $IP, UDP Port <assigned driver port>.
EOF
