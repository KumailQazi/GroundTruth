#!/usr/bin/env bash
set -euo pipefail

# Seeds live onyx-1 /v1 realms so gnoweb displays a populated sensor feed,
# 3 staked witness addresses, PAID_SELLER + REFUNDED_BUYER shipments, and a SLASHED witness.
# Prompts ONCE for your deployer key password.

GNOKEY="${GNOKEY:-/Users/imac/.gno/bin/gnokey}"
RPC="https://rpc.onyx.testnets.gno.land:443"
CID="onyx-1"
ADDR="g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76"
GT="gno.land/r/${ADDR}/groundtruth/v1"
CC="gno.land/r/${ADDR}/coldchain/v1"

read -s -p "Enter deployer key password: " PASS
echo ""

h() { curl -s "$RPC/status" | python3 -c 'import sys,json;print(json.load(sys.stdin)["result"]["sync_info"]["latest_block_height"])'; }

# Create ephemeral demo witness/seller keys in /tmp/gt_onyx_demo (not committed)
DEMO_HOME=/tmp/gt_onyx_demo
rm -rf "$DEMO_HOME" && mkdir -p "$DEMO_HOME"
for K in w1 w2 w3 seller; do
  printf "\n\n" | "$GNOKEY" add "$K" --home "$DEMO_HOME" --insecure-password-stdin >/dev/null 2>&1
done
W1=$($GNOKEY list --home "$DEMO_HOME" | awk '$2=="w1"{print $6}')
W2=$($GNOKEY list --home "$DEMO_HOME" | awk '$2=="w2"{print $6}')
W3=$($GNOKEY list --home "$DEMO_HOME" | awk '$2=="w3"{print $6}')
SELLER=$($GNOKEY list --home "$DEMO_HOME" | awk '$2=="seller"{print $6}')

echo "Funding demo witness keys from deployer (6000000ugnot each)..."
for DEST in "$W1" "$W2" "$W3"; do
  printf "%s\n" "$PASS" | "$GNOKEY" maketx send --insecure-password-stdin --to "$DEST" --send 6000000ugnot -gas-fee 1000000ugnot -gas-wanted 2000000 -chainid "$CID" -remote "$RPC" -broadcast deployer
done

dep_call() {
  printf "%s\n" "$PASS" | "$GNOKEY" maketx call --insecure-password-stdin "$@" -gas-fee 1000000ugnot -gas-wanted 60000000 -chainid "$CID" -remote "$RPC" -broadcast deployer
}
demo_call() {
  local key="$1"; shift
  printf "\n" | "$GNOKEY" maketx call --home "$DEMO_HOME" --insecure-password-stdin "$@" -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CID" -remote "$RPC" -broadcast "$key"
}

echo "1) RegisterSensor cold-insulin-01 + 3 witnesses..."
dep_call -pkgpath "$GT" -func RegisterSensor -args "cold-insulin-01" -args "temp_c" -args "mC" -args "0" -args "3"
for WA in "$W1" "$W2" "$W3"; do
  dep_call -pkgpath "$GT" -func RegisterWitness -args "cold-insulin-01" -args "$WA" -send 1000000ugnot
done

echo "2) Compliant 2-block window -> PAID_SELLER..."
H1=$(h); H2=$((H1 + 1))
until [ "$(h)" -ge "$H2" ]; do sleep 2; done
for H in "$H1" "$H2"; do
  demo_call w1 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "4100" -args "$H" -args "1"
  demo_call w2 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "4300" -args "$H" -args "1"
  demo_call w3 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "15000" -args "$H" -args "1"
done
dep_call -pkgpath "$CC" -func OpenShipment -args "cold-insulin-01" -args "$SELLER" -args "2000" -args "8000" -args "0" -args "$H1" -args "$H2" -send 5000000ugnot
dep_call -pkgpath "$CC" -func Settle -args "1"

echo "3) Excursion 2-block window -> REFUNDED_BUYER..."
H3=$(h); H4=$((H3 + 1))
until [ "$(h)" -ge "$H4" ]; do sleep 2; done
for H in "$H3" "$H4"; do
  demo_call w1 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "9400" -args "$H" -args "2"
  demo_call w2 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "9500" -args "$H" -args "2"
  demo_call w3 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "9350" -args "$H" -args "2"
done
dep_call -pkgpath "$CC" -func OpenShipment -args "cold-insulin-01" -args "$SELLER" -args "2000" -args "8000" -args "0" -args "$H3" -args "$H4" -send 5000000ugnot
dep_call -pkgpath "$CC" -func Settle -args "2"

echo "4) Equivocation -> DisputeEquivocation slash on w3..."
demo_call w3 -pkgpath "$GT" -func SubmitReading -args "cold-insulin-01" -args "18900" -args "$H4" -args "99"
dep_call -pkgpath "$GT" -func DisputeEquivocation -args "cold-insulin-01" -args "$W3" -args "$H4"

echo "=== FINAL ONYX-1 RENDER ==="
"$GNOKEY" query vm/qeval -data "${GT}.Render(\"\")" -remote "$RPC"
"$GNOKEY" query vm/qeval -data "${CC}.Render(\"\")" -remote "$RPC"
echo "Seller balance ($SELLER): $("$GNOKEY" query "bank/balances/$SELLER" -remote "$RPC")"
rm -rf "$DEMO_HOME"
