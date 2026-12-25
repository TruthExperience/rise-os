#!/usr/bin/env bash
# Create the four Oracle Cloud Always Free VMs for the PitBoss mesh.
#
# Uses the OCI CLI and the Oracle API credentials saved in project Secrets:
#   OCI_CLI_USER, OCI_CLI_TENANCY, OCI_CLI_FINGERPRINT, OCI_CLI_REGION,
#   OCI_CLI_KEY_CONTENT, OCI_CLI_COMPARTMENT_ID (optional; defaults to tenancy)
#
# Optional overrides:
#   OCI_SSH_PUBLIC_KEY       use this SSH public key instead of a key file
#   SSH_PRIVATE_KEY_PATH     SSH key to create/use (default: ~/.ssh/pitboss_mesh)
#   SSH_ALLOWED_CIDR         IPv4 CIDR allowed to SSH (default: this computer's public IP /32)
#   ALLOW_OPEN_SSH=1         required to allow SSH from 0.0.0.0/0
#   OCI_AVAILABILITY_DOMAIN  use one availability domain (default: try each AD)
#   OCI_IMAGE_CORE_ID        image OCID for the core/standby VMs (x86_64)
#   OCI_IMAGE_EDGE_ID        image OCID for the edge VMs (aarch64)
#   CORE_SHAPE=VM.Standard.E2.1.Micro       (Always Free AMD Micro)
#   EDGE_SHAPE=VM.Standard.A1.Flex          (Always Free Arm)
#   EDGE_OCPUS=1  EDGE_MEMORY_GB=6
#   BOOT_VOLUME_GB=50
#   OCI_VCN_NAME, OCI_SUBNET_NAME, OCI_SECLIST_NAME, OCI_IGW_NAME
#   OCI_VCN_CIDR=10.0.0.0/16, OCI_SUBNET_CIDR=10.0.1.0/24
#
# SSH (TCP 22) is restricted to SSH_ALLOWED_CIDR. When it is unset, the script
# detects your current public IP and allows only that /32. SSH is never opened
# to the world unless ALLOW_OPEN_SSH=1 is also set.
#
# Safe to re-run: existing VCN, subnet, security list, gateway and named
# instances are reused; security list rules are refreshed; nothing is deleted.

set -euo pipefail
umask 077

usage() {
  cat <<'EOF'
Create the 4 PitBoss Oracle Cloud Always Free VMs with the OCI CLI.

Required environment (project Secrets):
  OCI_CLI_USER, OCI_CLI_TENANCY, OCI_CLI_FINGERPRINT, OCI_CLI_REGION,
  OCI_CLI_KEY_CONTENT, OCI_CLI_COMPARTMENT_ID (optional; root tenancy if unset)

Or use an existing OCI CLI profile at $OCI_CLI_CONFIG_FILE or ~/.oci/config.

SSH access:
  By default TCP 22 is allowed only from your current public IP (/32).
  Set SSH_ALLOWED_CIDR=203.0.113.10/32 to choose another address or range.
  Opening SSH to 0.0.0.0/0 also requires ALLOW_OPEN_SSH=1.

The script creates/reuses:
  - VCN pitboss-mesh-vcn (10.0.0.0/16) with Internet Gateway and route
  - Security list: TCP 22 from SSH_ALLOWED_CIDR, UDP 20777, UDP 20778,
    UDP 30000-39999 from anywhere
  - Public subnet pitboss-mesh-subnet (10.0.1.0/24)
  - oracle-core-1, oracle-standby-1 (VM.Standard.E2.1.Micro, Oracle Linux 9)
  - oracle-edge-1, oracle-edge-2 (VM.Standard.A1.Flex 1 OCPU / 6 GB, Oracle Linux 9)

Run: bash scripts/oracle-mesh-provision.sh
EOF
}

if [ "${1:-}" = "--help" ] || [ "${1:-}" = "-h" ]; then
  usage
  exit 0
fi

if ! command -v oci >/dev/null 2>&1; then
  echo "OCI CLI (oci) is not installed." >&2
  echo "Install it first: https://docs.oracle.com/en-us/iaas/Content/API/SDKDocs/cliinstall.htm" >&2
  echo "  Linux/macOS: bash -c \"\$(curl -L https://raw.githubusercontent.com/oracle/oci-cli/master/scripts/install/install.sh)\"" >&2
  exit 1
fi

WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/pitboss-oci.XXXXXX")"
cleanup() {
  [ -n "${WORK_DIR:-}" ] && rm -rf "$WORK_DIR"
  return 0
}
trap cleanup EXIT

CONFIG_FILE=""
KEY_FILE=""
PUBKEY_FILE="$WORK_DIR/pubkey"
RESULTS_FILE="$WORK_DIR/results"

has_value() {
  [ -n "${1:-}" ] && [ "$1" != "null" ]
}

valid_ipv4_cidr() {
  local cidr="$1" ip prefix octet old_ifs
  case "$cidr" in
    */*) ;;
    *) return 1 ;;
  esac
  ip="${cidr%/*}"
  prefix="${cidr#*/}"
  case "$prefix" in ''|*[!0-9]*) return 1 ;; esac
  [ "$prefix" -le 32 ] || return 1
  old_ifs="$IFS"
  IFS=.
  set -- $ip
  IFS="$old_ifs"
  [ "$#" -eq 4 ] || return 1
  for octet in "$@"; do
    case "$octet" in ''|*[!0-9]*) return 1 ;; esac
    [ "$octet" -le 255 ] || return 1
  done
  return 0
}

# ── Credentials and config ───────────────────────────────────────────────────
if [ -n "${OCI_CLI_KEY_CONTENT:-}" ]; then
  missing=""
  for name in OCI_CLI_USER OCI_CLI_TENANCY OCI_CLI_FINGERPRINT OCI_CLI_REGION; do
    eval "value=\${$name:-}"
    [ -z "$value" ] && missing="$missing $name"
  done
  if [ -n "$missing" ]; then
    echo "Missing OCI credential values:$missing" >&2
    echo "Save them in project Secrets, then run this script again." >&2
    exit 1
  fi
  KEY_FILE="$WORK_DIR/key.pem"
  CONFIG_FILE="$WORK_DIR/config"
  printf '%b' "$OCI_CLI_KEY_CONTENT" > "$KEY_FILE"
  chmod 600 "$KEY_FILE"
  if ! grep -q "PRIVATE KEY" "$KEY_FILE"; then
    echo "OCI_CLI_KEY_CONTENT does not look like a PEM private key." >&2
    exit 1
  fi
  cat > "$CONFIG_FILE" <<EOF
[DEFAULT]
user=$OCI_CLI_USER
fingerprint=$OCI_CLI_FINGERPRINT
tenancy=$OCI_CLI_TENANCY
region=$OCI_CLI_REGION
key_file=$KEY_FILE
EOF
  chmod 600 "$CONFIG_FILE"
  export OCI_CLI_CONFIG_FILE="$CONFIG_FILE"
  REGION="$OCI_CLI_REGION"
  TENANCY_ID="$OCI_CLI_TENANCY"
  COMPARTMENT_ID="${OCI_CLI_COMPARTMENT_ID:-$OCI_CLI_TENANCY}"
elif [ -n "${OCI_CLI_CONFIG_FILE:-}" ] || [ -f "${HOME:-}/.oci/config" ]; then
  CONFIG_PATH="${OCI_CLI_CONFIG_FILE:-$HOME/.oci/config}"
  export OCI_CLI_CONFIG_FILE="$CONFIG_PATH"
  REGION="${OCI_CLI_REGION:-$(awk -F= '/^[[:space:]]*region[[:space:]]*=/{gsub(/[[:space:]]/,"",$2); print $2; exit}' "$CONFIG_PATH")}"
  TENANCY_ID="${OCI_CLI_TENANCY:-$(awk -F= '/^[[:space:]]*tenancy[[:space:]]*=/{gsub(/[[:space:]]/,"",$2); print $2; exit}' "$CONFIG_PATH")}"
  if [ -z "$REGION" ] || [ -z "$TENANCY_ID" ]; then
    echo "Could not read region/tenancy from OCI CLI config." >&2
    exit 1
  fi
  COMPARTMENT_ID="${OCI_CLI_COMPARTMENT_ID:-$TENANCY_ID}"
else
  echo "No Oracle Cloud credentials found." >&2
  echo "Save OCI_CLI_USER, OCI_CLI_TENANCY, OCI_CLI_FINGERPRINT, OCI_CLI_REGION," >&2
  echo "OCI_CLI_KEY_CONTENT and OCI_CLI_COMPARTMENT_ID in project Secrets." >&2
  exit 1
fi

# ── Settings ─────────────────────────────────────────────────────────────────
VCN_NAME="${OCI_VCN_NAME:-pitboss-mesh-vcn}"
SUBNET_NAME="${OCI_SUBNET_NAME:-pitboss-mesh-subnet}"
SECLIST_NAME="${OCI_SECLIST_NAME:-pitboss-mesh-sec-list}"
IGW_NAME="${OCI_IGW_NAME:-pitboss-mesh-igw}"
VCN_CIDR="${OCI_VCN_CIDR:-10.0.0.0/16}"
SUBNET_CIDR="${OCI_SUBNET_CIDR:-10.0.1.0/24}"
BOOT_VOLUME_GB="${BOOT_VOLUME_GB:-50}"
CORE_SHAPE="${CORE_SHAPE:-VM.Standard.E2.1.Micro}"
EDGE_SHAPE="${EDGE_SHAPE:-VM.Standard.A1.Flex}"
EDGE_OCPUS="${EDGE_OCPUS:-1}"
EDGE_MEMORY_GB="${EDGE_MEMORY_GB:-6}"

SSH_IDENTITY="${SSH_PRIVATE_KEY_PATH:-$HOME/.ssh/pitboss_mesh}"
if [ -n "${OCI_SSH_PUBLIC_KEY:-}" ]; then
  SSH_PUBLIC_KEY="$OCI_SSH_PUBLIC_KEY"
elif [ -f "$SSH_IDENTITY.pub" ]; then
  SSH_PUBLIC_KEY="$(cat "$SSH_IDENTITY.pub")"
elif [ -f "$SSH_IDENTITY" ]; then
  if ! command -v ssh-keygen >/dev/null 2>&1; then
    echo "ssh-keygen is required to read $SSH_IDENTITY. Set OCI_SSH_PUBLIC_KEY instead." >&2
    exit 1
  fi
  SSH_PUBLIC_KEY="$(ssh-keygen -y -f "$SSH_IDENTITY" 2>/dev/null || true)"
  if [ -z "$SSH_PUBLIC_KEY" ]; then
    echo "Could not read the public key from $SSH_IDENTITY. Set OCI_SSH_PUBLIC_KEY or SSH_PRIVATE_KEY_PATH." >&2
    exit 1
  fi
else
  if ! command -v ssh-keygen >/dev/null 2>&1; then
    echo "ssh-keygen (OpenSSH) is required to create a key. Set OCI_SSH_PUBLIC_KEY to use an existing key." >&2
    exit 1
  fi
  mkdir -p "$(dirname "$SSH_IDENTITY")"
  ssh-keygen -t ed25519 -N "" -C "pitboss-mesh" -f "$SSH_IDENTITY" >/dev/null
  SSH_PUBLIC_KEY="$(cat "$SSH_IDENTITY.pub")"
  echo "Created SSH key: $SSH_IDENTITY"
fi

printf '%s\n' "$SSH_PUBLIC_KEY" > "$PUBKEY_FILE"
chmod 600 "$PUBKEY_FILE"

# ── SSH ingress restriction ──────────────────────────────────────────────────
SSH_ALLOWED_CIDR="${SSH_ALLOWED_CIDR:-}"
if [ -z "$SSH_ALLOWED_CIDR" ]; then
  if ! command -v curl >/dev/null 2>&1; then
    echo "curl is required to detect your public IP for SSH access." >&2
    echo "Set SSH_ALLOWED_CIDR=<your-ip>/32 and run again." >&2
    exit 1
  fi
  ssh_ip="$(curl -fsS --max-time 5 https://api.ipify.org 2>/dev/null || true)"
  if ! valid_ipv4_cidr "${ssh_ip}/32"; then
    echo "Could not detect your public IPv4 address for SSH access." >&2
    echo "Set SSH_ALLOWED_CIDR=<your-ip>/32 and run again." >&2
    exit 1
  fi
  SSH_ALLOWED_CIDR="${ssh_ip}/32"
fi
if ! valid_ipv4_cidr "$SSH_ALLOWED_CIDR"; then
  echo "SSH_ALLOWED_CIDR must be an IPv4 CIDR such as 203.0.113.10/32." >&2
  exit 1
fi
if [ "$SSH_ALLOWED_CIDR" = "0.0.0.0/0" ] && [ "${ALLOW_OPEN_SSH:-0}" != "1" ]; then
  echo "Refusing to open SSH (TCP 22) to 0.0.0.0/0." >&2
  echo "Set SSH_ALLOWED_CIDR=<your-ip>/32, or set ALLOW_OPEN_SSH=1 to override." >&2
  exit 1
fi

echo "Region: $REGION"
echo "Compartment: $COMPARTMENT_ID"
echo "SSH allowed from: $SSH_ALLOWED_CIDR"

# ── Availability domains ─────────────────────────────────────────────────────
if [ -n "${OCI_AVAILABILITY_DOMAIN:-}" ]; then
  AD_LIST="$OCI_AVAILABILITY_DOMAIN"
else
  if ! ADS_RAW="$(oci iam availability-domain list --compartment-id "$TENANCY_ID" --query 'data[].name' --raw-output)"; then
    echo "Could not list availability domains. Check OCI credentials, OCI_CLI_TENANCY and OCI_CLI_REGION." >&2
    exit 1
  fi
  AD_LIST="$(printf '%s\n' "$ADS_RAW" | tr -d '[]"' | tr ',' '\n' | sed '/^[[:space:]]*$/d')"
fi
if [ -z "$AD_LIST" ]; then
  echo "No availability domains were returned. Check OCI_CLI_TENANCY and OCI_CLI_REGION." >&2
  exit 1
fi

# ── Network ─────────────────────────────────────────────────────────────────
VCN_ID="$(oci network vcn list --compartment-id "$COMPARTMENT_ID" --display-name "$VCN_NAME" --query 'data[0].id' --raw-output)"
if has_value "$VCN_ID"; then
  echo "Reusing VCN $VCN_NAME ($VCN_ID)."
else
  VCN_ID="$(oci network vcn create \
    --compartment-id "$COMPARTMENT_ID" \
    --cidr-blocks "[\"$VCN_CIDR\"]" \
    --display-name "$VCN_NAME" \
    --dns-label "pitbossmesh" \
    --wait-for-state AVAILABLE \
    --wait-interval-seconds 5 \
    --query 'data.id' --raw-output)"
  echo "Created VCN $VCN_NAME ($VCN_ID)."
fi

RT_ID="$(oci network vcn get --vcn-id "$VCN_ID" --query 'data."default-route-table-id"' --raw-output)"
if ! has_value "$RT_ID"; then
  echo "Could not read the VCN default route table." >&2
  exit 1
fi

IGW_ID="$(oci network internet-gateway list --compartment-id "$COMPARTMENT_ID" --vcn-id "$VCN_ID" --display-name "$IGW_NAME" --query 'data[0].id' --raw-output)"
if has_value "$IGW_ID"; then
  echo "Reusing Internet Gateway $IGW_NAME."
else
  IGW_ID="$(oci network internet-gateway create \
    --compartment-id "$COMPARTMENT_ID" \
    --vcn-id "$VCN_ID" \
    --is-enabled true \
    --display-name "$IGW_NAME" \
    --wait-for-state AVAILABLE \
    --query 'data.id' --raw-output)"
  echo "Created Internet Gateway $IGW_NAME."
fi

if ! oci network route-table update \
  --rt-id "$RT_ID" \
  --route-rules "[{\"destination\":\"0.0.0.0/0\",\"networkEntityId\":\"$IGW_ID\"}]" >/dev/null; then
  echo "Could not set the default route to the Internet Gateway." >&2
  exit 1
fi

INGRESS_RULES="[{\"source\":\"$SSH_ALLOWED_CIDR\",\"protocol\":\"6\",\"isStateless\":false,\"tcpOptions\":{\"destinationPortRange\":{\"min\":22,\"max\":22}}},{\"source\":\"0.0.0.0/0\",\"protocol\":\"17\",\"isStateless\":false,\"udpOptions\":{\"destinationPortRange\":{\"min\":20777,\"max\":20777}}},{\"source\":\"0.0.0.0/0\",\"protocol\":\"17\",\"isStateless\":false,\"udpOptions\":{\"destinationPortRange\":{\"min\":20778,\"max\":20778}}},{\"source\":\"0.0.0.0/0\",\"protocol\":\"17\",\"isStateless\":false,\"udpOptions\":{\"destinationPortRange\":{\"min\":30000,\"max\":39999}}}]"
EGRESS_RULES='[{"destination":"0.0.0.0/0","protocol":"all","isStateless":false}]'

SL_ID="$(oci network security-list list --compartment-id "$COMPARTMENT_ID" --vcn-id "$VCN_ID" --display-name "$SECLIST_NAME" --query 'data[0].id' --raw-output)"
if has_value "$SL_ID"; then
  if ! oci network security-list update \
    --security-list-id "$SL_ID" \
    --ingress-security-rules "$INGRESS_RULES" \
    --egress-security-rules "$EGRESS_RULES" \
    --force >/dev/null; then
    echo "Could not update security list $SECLIST_NAME with SSH from $SSH_ALLOWED_CIDR." >&2
    exit 1
  fi
  echo "Updated security list $SECLIST_NAME (SSH from $SSH_ALLOWED_CIDR; UDP 20777, 20778, 30000-39999)."
else
  SL_ID="$(oci network security-list create \
    --compartment-id "$COMPARTMENT_ID" \
    --vcn-id "$VCN_ID" \
    --display-name "$SECLIST_NAME" \
    --ingress-security-rules "$INGRESS_RULES" \
    --egress-security-rules "$EGRESS_RULES" \
    --wait-for-state AVAILABLE \
    --query 'data.id' --raw-output)"
  echo "Created security list $SECLIST_NAME (SSH from $SSH_ALLOWED_CIDR; UDP 20777, 20778, 30000-39999)."
fi

SUBNET_ID="$(oci network subnet list --compartment-id "$COMPARTMENT_ID" --vcn-id "$VCN_ID" --display-name "$SUBNET_NAME" --query 'data[0].id' --raw-output)"
if has_value "$SUBNET_ID"; then
  echo "Reusing subnet $SUBNET_NAME."
else
  SUBNET_ID="$(oci network subnet create \
    --compartment-id "$COMPARTMENT_ID" \
    --vcn-id "$VCN_ID" \
    --cidr-block "$SUBNET_CIDR" \
    --display-name "$SUBNET_NAME" \
    --route-table-id "$RT_ID" \
    --security-list-ids "[\"$SL_ID\"]" \
    --wait-for-state AVAILABLE \
    --wait-interval-seconds 5 \
    --query 'data.id' --raw-output)"
  echo "Created public subnet $SUBNET_NAME ($SUBNET_ID)."
fi

# ── Images ───────────────────────────────────────────────────────────────────
try_image_list() {
  local shape="$1" version="$2" err_file="$3"
  if [ -n "$version" ]; then
    oci compute image list \
      --compartment-id "$COMPARTMENT_ID" \
      --operating-system "Oracle Linux" \
      --operating-system-version "$version" \
      --shape "$shape" \
      --sort-by TIMECREATED --sort-order DESC \
      --query 'data[0].id' --raw-output 2>"$err_file"
  else
    oci compute image list \
      --compartment-id "$COMPARTMENT_ID" \
      --operating-system "Oracle Linux" \
      --shape "$shape" \
      --sort-by TIMECREATED --sort-order DESC \
      --query 'data[0].id' --raw-output 2>"$err_file"
  fi
}

resolve_image() {
  local shape="$1" override="${2:-}" id="" err_file=""
  if has_value "$override"; then
    printf '%s' "$override"
    return 0
  fi
  err_file="$(mktemp "$WORK_DIR/err.XXXXXX")"
  if ! id="$(try_image_list "$shape" "9" "$err_file")"; then
    echo "Failed to list Oracle Linux 9 images for shape $shape:" >&2
    cat "$err_file" >&2
    return 1
  fi
  if ! has_value "$id"; then
    if ! id="$(try_image_list "$shape" "" "$err_file")"; then
      echo "Failed to list Oracle Linux images for shape $shape:" >&2
      cat "$err_file" >&2
      return 1
    fi
  fi
  if ! has_value "$id"; then
    echo "Could not find an Oracle Linux image for shape $shape in $REGION." >&2
    echo "Set OCI_IMAGE_CORE_ID and OCI_IMAGE_EDGE_ID to explicit image OCIDs." >&2
    return 1
  fi
  printf '%s' "$id"
}

CORE_IMAGE_ID="$(resolve_image "$CORE_SHAPE" "${OCI_IMAGE_CORE_ID:-}")"
EDGE_IMAGE_ID="$CORE_IMAGE_ID"
if [ "$EDGE_SHAPE" != "$CORE_SHAPE" ] || has_value "${OCI_IMAGE_EDGE_ID:-}"; then
  EDGE_IMAGE_ID="$(resolve_image "$EDGE_SHAPE" "${OCI_IMAGE_EDGE_ID:-}")"
fi
echo "Core/standby image: $CORE_IMAGE_ID"
echo "Edge image: $EDGE_IMAGE_ID"

# ── Instances ────────────────────────────────────────────────────────────────
launch_node() {
  local id="$1" role="$2" shape="$3" display="$4" ocpus="${5:-}" mem="${6:-}"
  local token_key="$role"
  local image_id="$CORE_IMAGE_ID"
  [ "$role" = "edge" ] && image_id="$EDGE_IMAGE_ID"

  local instance_id="" existing_id="" err_file
  err_file="$(mktemp "$WORK_DIR/err.XXXXXX")"
  if ! existing_id="$(oci compute instance list --compartment-id "$COMPARTMENT_ID" --display-name "$display" --query 'data[0].id' --raw-output 2>"$err_file")"; then
    echo "Failed to look up existing instance $display:" >&2
    cat "$err_file" >&2
    return 1
  fi
  if has_value "$existing_id"; then
    local existing_state=""
    if ! existing_state="$(oci compute instance get --instance-id "$existing_id" --query 'data."lifecycle-state"' --raw-output 2>"$err_file")"; then
      echo "Failed to read existing instance $display ($existing_id):" >&2
      cat "$err_file" >&2
      return 1
    fi
    if [ "$existing_state" != "TERMINATED" ] && [ "$existing_state" != "TERMINATING" ]; then
      instance_id="$existing_id"
      echo "Reusing $display ($instance_id, state $existing_state)."
    fi
  fi

  if [ -z "$instance_id" ]; then
    local shape_args=()
    case "$shape" in
      *.Flex)
        shape_args=(--shape-config "{\"ocpus\":$ocpus,\"memoryInGBs\":$mem}")
        ;;
    esac
    local launched=0 last_capacity_err="" ad out
    for ad in $AD_LIST; do
      if out="$(oci compute instance launch \
        --compartment-id "$COMPARTMENT_ID" \
        --availability-domain "$ad" \
        --display-name "$display" \
        --shape "$shape" \
        ${shape_args[@]+"${shape_args[@]}"} \
        --image-id "$image_id" \
        --subnet-id "$SUBNET_ID" \
        --assign-public-ip true \
        --ssh-authorized-keys-file "$PUBKEY_FILE" \
        --boot-volume-size-in-gbs "$BOOT_VOLUME_GB" \
        --query 'data.id' --raw-output 2>"$err_file")" && has_value "$out"; then
        instance_id="$out"
        launched=1
        echo "Created $display in $ad ($instance_id)."
        break
      fi
      if grep -qiE 'out of host capacity|OutOfHostCapacity|host capacity' "$err_file"; then
        last_capacity_err="$(head -c 300 "$err_file" | tr '\r\n' ' ')"
        echo "  $display: $ad has no capacity; trying next availability domain..." >&2
        continue
      fi
      echo "Failed to launch $display in $ad:" >&2
      cat "$err_file" >&2
      return 1
    done
    if [ "$launched" -ne 1 ]; then
      echo "Could not launch $display in any availability domain." >&2
      [ -n "$last_capacity_err" ] && echo "Last capacity error: $last_capacity_err" >&2
      return 1
    fi
  fi

  local state="" i
  for i in $(seq 1 36); do
    if state="$(oci compute instance get --instance-id "$instance_id" --query 'data."lifecycle-state"' --raw-output 2>"$err_file")"; then
      [ "$state" = "RUNNING" ] && break
      case "$state" in
        TERMINATED|TERMINATING)
          echo "Instance $display ($instance_id) entered state $state." >&2
          return 1
          ;;
      esac
    fi
    sleep 5
  done
  if [ "$state" != "RUNNING" ]; then
    echo "Instance $display ($instance_id) is ${state:-unknown}, not RUNNING after the wait." >&2
    echo "Check the Oracle Cloud console before running the setup script." >&2
    return 1
  fi

  local ad_name ip
  ad_name="$(oci compute instance get --instance-id "$instance_id" --query 'data."availability-domain"' --raw-output)"
  ip=""
  for _ in $(seq 1 24); do
    ip="$(oci compute instance list-vnics --instance-id "$instance_id" --query 'data[0]."public-ip"' --raw-output 2>/dev/null || true)"
    if has_value "$ip"; then break; fi
    sleep 5
  done
  if ! has_value "$ip"; then ip="(pending - check Oracle console)"; fi
  printf '%s|%s|%s|%s|%s|%s\n' "$id" "$role" "$shape" "$ad_name" "$ip" "$instance_id" >> "$RESULTS_FILE"
}

launch_node "oracle-core-1" "core" "$CORE_SHAPE" "Oracle Core 1" "" ""
launch_node "oracle-standby-1" "standby" "$CORE_SHAPE" "Oracle Standby 1" "" ""
launch_node "oracle-edge-1" "edge" "$EDGE_SHAPE" "Oracle Edge 1" "$EDGE_OCPUS" "$EDGE_MEMORY_GB"
launch_node "oracle-edge-2" "edge" "$EDGE_SHAPE" "Oracle Edge 2" "$EDGE_OCPUS" "$EDGE_MEMORY_GB"

# ── Summary ──────────────────────────────────────────────────────────────────
echo ""
echo "PitBoss mesh VMs (region: $REGION)"
printf '%-18s %-8s %-24s %-18s %s\n' "NODE" "ROLE" "SHAPE" "PUBLIC IP" "INSTANCE"
while IFS='|' read -r node role shape ad ip instance_id; do
  printf '%-18s %-8s %-24s %-18s %s\n' "$node" "$role" "$shape" "$ip" "$instance_id"
done < "$RESULTS_FILE"

SSH_PRINT="$SSH_IDENTITY"
if [ ! -f "$SSH_PRINT" ]; then SSH_PRINT="<your-ssh-private-key>"; fi

echo ""
echo "SSH access is allowed only from: $SSH_ALLOWED_CIDR"
echo "Next steps:"
echo "1. Set INFRA_HEARTBEAT_SECRET on Vercel (same value on every VM below)."
echo "   Optional: PITBOSS_ADMIN_DISCORD_IDS for admin page access."
echo "2. Install the mesh agent on each VM with scripts/oracle-mesh-setup.sh:"
while IFS='|' read -r node role shape ad ip instance_id; do
  if [ "$ip" = "(pending - check Oracle console)" ]; then continue; fi
  echo ""
  echo "  # $node ($role)"
  echo "  scp -i \"$SSH_PRINT\" scripts/oracle-mesh-setup.sh opc@$ip:/tmp/oracle-mesh-setup.sh"
  echo "  ssh -i \"$SSH_PRINT\" opc@$ip \"sudo NODE_ID=$node NODE_ROLE=$role NODE_NAME='$node' NODE_REGION=$REGION PITBOSS_HEARTBEAT_SECRET='<same-secret-as-Vercel>' bash /tmp/oracle-mesh-setup.sh\""
done < "$RESULTS_FILE"
echo ""
echo "3. Check https://rise-os-gules.vercel.app/api/pitboss/infra/health:"
echo "   expect mesh.live: 4 and db.ok: true."
