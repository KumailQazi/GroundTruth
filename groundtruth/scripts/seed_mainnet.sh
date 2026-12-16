#!/usr/bin/env bash
set -euo pipefail

# Gas-frugal mainnet (gnoland-1) seeding script for Groundtruth.
# Usage:
#   KEY=mainnet_deployer ADDR=g1... ./scripts/seed_mainnet.sh

GNOKEY="${GNOKEY:-gnokey}"
RPC="${RPC:-https://rpc.gno.land:443}"
CID="${CID:-gnoland-1}"
KEY="${KEY:?Set KEY=<your-funded-mainnet-key>}"
ADDR="${ADDR:?Set ADDR=<your-mainnet-g1-address>}"
SUFFIX="${SUFFIX:-/v1}"

GT="gno.land/r/${ADDR}/groundtruth${SUFFIX}"
CC="gno.land/r/${ADDR}/coldchain${SUFFIX}"

read -s -p "Enter $KEY password: " PASS
echo ""

h() { curl -s "$RPC/status" | python3 -c 'import sys,json;print(json.load(sys.stdin)["result"]["sync_info"]["latest_block_height"])'; }

DEMO_HOME=/tmp/gt_mainnet_demo
rm -rf "$DEMO_HOME" && mkdir -p "$DEMO_HOME"
for K in w1 w2 w3 seller; do
  printf "\n\n" | "$GNOKEY" add "$K" --home "$DEMO_HOME" --insecure-password-stdin >/dev/null 2>&1
done
W1=$($GNOKEY list --home "$DEMO_HOME" | awk '$2=="w1"{print $6}')
W2=$($GNOKEY list --home "$DEMO_HOME" | awk '$2=="w2"{print $6}')
W3=$($GNOKEY list --home "$DEMO_HOME" | awk '$2=="w3"{print $6}')
SELLER=$($GNOKEY list --home "$DEMO_HOME" | awk '$2=="seller"{print $6}')

echo "Funding 3 witness accounts (3000000ugnot each)..."
for DEST in "$W1" "$W2" "$W3"; do
  printf "%s\n" "$PASS" | "$GNOKEY" maketx send --insecure-password-stdin --to "$DEST" --send 3000000ugnot -gas-fee 1000000ugnot -gas-wanted 2000000 -chainid "$CID" -remote "$RPC" -broadcast "$KEY"
done

dep_call() {
  printf "%s\n" "$PASS" | "$GNOKEY" maketx call --insecure-password-stdin "$@" -gas-fee 1000000ugnot -gas-wanted 60000000 -chainid "$CID" -remote "$RPC" -broadcast "$KEY"
}
demo_call() {
  local wkey="$1"; shift
  printf "\n" | "$GNOKEY" maketx call --home "$DEMO_HOME" --insecure-password-stdin "$@" -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CID" -remote "$RPC" -broadcast "$wkey"
}

echo "1) RegisterSensor cold-insulin-01 + 3 staked witness addresses..."
dep_call -pkgpath "$GT" -func RegisterSensor -args "cold-insulin-01" -args "temp_c" -args "mC" -args "0" -args "3"
for WA in "$W1" "$W2" "$W3"; do
  dep_call -pkgpath "$GT" -func RegisterWitness -args "cold-insulin-01" -args "$WA" -send 1000000ugnot
done

echo "2) Compliant 2-block window -> PAID_SELLER (100000ugnot escrow)..."
H1=$(h); H2=$((H1 + 1))
until [ "$(h)" -ge "$H2" ]; do sleep 2; done
for H in "$H1" "$H2"; do
  demo_call w1 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "4100" -args "$H" -args "1"
  demo_call w2 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "4300" -args "$H" -args "1"
  demo_call w3 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "15000" -args "$H" -args "1"
done
dep_call -pkgpath "$CC" -func OpenShipment -args "cold-insulin-01" -args "$SELLER" -args "2000" -args "8000" -args "0" -args "$H1" -args "$H2" -send 100000ugnot
dep_call -pkgpath "$CC" -func Settle -args "1"

echo "3) Equivocation -> DisputeEquivocation slash on w3..."
H_NOW=$(h)
demo_call w3 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "4200" -args "$H_NOW" -args "10"
demo_call w3 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "18900" -args "$H_NOW" -args "11"
dep_call -pkgpath "$GT" -func DisputeEquivocation -args "cold-insulin-01" -args "$W3" -args "$H_NOW"

"$GNOKEY" query vm/qeval -data "${GT}.Render(\"\")" -remote "$RPC"
"$GNOKEY" query vm/qeval -data "${CC}.Render(\"\")" -remote "$RPC"
rm -rf "$DEMO_HOME"
