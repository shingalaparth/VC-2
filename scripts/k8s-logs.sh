#!/usr/bin/env bash
# View logs from private AKS clusters (prod or nonprod) via az aks command invoke.
# No VPN required — tunnels through Azure control plane.
#
# Usage:
#   ./scripts/k8s-logs.sh [env] [service] [options]
#
# Examples:
#   ./scripts/k8s-logs.sh prod system-api-v2
#   ./scripts/k8s-logs.sh nonprod pipecat-workflow --since=1h
#   ./scripts/k8s-logs.sh prod web-admin --tail=200
#   ./scripts/k8s-logs.sh prod --pods           # just list pods
#   ./scripts/k8s-logs.sh prod --events         # show events (crashloops, OOM etc)

set -euo pipefail

PROD_SUB="cdcb40c6-b4a7-4888-b989-4e941b169063"
NONPROD_SUB="da753ffc-1cbc-4de5-aae8-2d64497b9992"

PROD_RG="aks-westus3-prod-rg"
NONPROD_RG="aks-westus3-nonprod-rg"

PROD_CLUSTER="acg-prod-aks"
NONPROD_CLUSTER="acg-nonprod-aks"

VALID_SERVICES=(web-admin system-api-v2 py-api job-scheduler-service pipecat-workflow redis-db selenium)

usage() {
  cat <<EOF
Usage: $(basename "$0") <env> [service|--pods|--events] [--tail=N] [--since=Xm|Xh] [--follow]

  env       prod | nonprod
  service   one of: ${VALID_SERVICES[*]}

Flags:
  --pods      list all pods with status
  --events    show cluster events (good for crashloop/OOM diagnosis)
  --tail=N    last N log lines (default: 150)
  --since=X   time window e.g. 30m, 1h, 2h (default: 30m)
  --follow    stream logs live (Ctrl+C to stop)

Examples:
  $(basename "$0") prod system-api-v2
  $(basename "$0") nonprod pipecat-workflow --since=1h --tail=300
  $(basename "$0") prod --pods
  $(basename "$0") prod --events
EOF
  exit 1
}

# ── Parse args ────────────────────────────────────────────────────────────────
ENV="${1:-}"
[[ -z "$ENV" ]] && usage
shift

SERVICE=""
SHOW_PODS=false
SHOW_EVENTS=false
TAIL=150
SINCE="30m"
FOLLOW=false

for arg in "$@"; do
  case "$arg" in
    --pods)    SHOW_PODS=true ;;
    --events)  SHOW_EVENTS=true ;;
    --follow)  FOLLOW=true ;;
    --tail=*)  TAIL="${arg#--tail=}" ;;
    --since=*) SINCE="${arg#--since=}" ;;
    -*)        echo "Unknown flag: $arg"; usage ;;
    *)         SERVICE="$arg" ;;
  esac
done

# ── Resolve cluster config ────────────────────────────────────────────────────
case "$ENV" in
  prod)
    SUB="$PROD_SUB"
    RG="$PROD_RG"
    CLUSTER="$PROD_CLUSTER"
    ;;
  nonprod)
    SUB="$NONPROD_SUB"
    RG="$NONPROD_RG"
    CLUSTER="$NONPROD_CLUSTER"
    ;;
  *)
    echo "Unknown env: '$ENV'. Use 'prod' or 'nonprod'."
    usage
    ;;
esac

invoke() {
  az aks command invoke \
    --resource-group "$RG" \
    --name "$CLUSTER" \
    --subscription "$SUB" \
    --command "$1" 2>&1
}

echo "=== AKS: $CLUSTER ($ENV) ==="
echo ""

# ── Mode: pods ────────────────────────────────────────────────────────────────
if $SHOW_PODS; then
  invoke "kubectl get pods -o wide"
  exit 0
fi

# ── Mode: events ─────────────────────────────────────────────────────────────
if $SHOW_EVENTS; then
  invoke "kubectl get events --sort-by=.lastTimestamp | tail -40"
  exit 0
fi

# ── Mode: logs ────────────────────────────────────────────────────────────────
[[ -z "$SERVICE" ]] && { echo "Specify a service or --pods / --events"; usage; }

# Validate service name
valid=false
for svc in "${VALID_SERVICES[@]}"; do
  [[ "$svc" == "$SERVICE" ]] && valid=true && break
done
if ! $valid; then
  echo "Unknown service '$SERVICE'. Valid: ${VALID_SERVICES[*]}"
  exit 1
fi

FOLLOW_FLAG=""
$FOLLOW && FOLLOW_FLAG="--follow"

LOG_CMD="kubectl logs -l app=${SERVICE} --tail=${TAIL} --since=${SINCE} --prefix --max-log-requests=10 ${FOLLOW_FLAG}"
echo "Command: $LOG_CMD"
echo "─────────────────────────────────────────────────────────"
invoke "$LOG_CMD"
