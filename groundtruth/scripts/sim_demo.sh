#!/usr/bin/env bash
set -euo pipefail

# Groundtruth 2-minute demo script using gnokey against local gnodev or onyx-1.
# Runs compliant PAID_SELLER and excursion REFUNDED_BUYER while all 3 witnesses
# are active, then demonstrates equivocation conflict storage and slashing.
#
# Usage:
#   RPC=https://rpc.onyx.testnets.gno.land:443 CHAIN_ID=onyx-1 ADDR=g1... ./scripts/sim_demo.sh

RPC="${RPC:-http://127.0.0.1:26657}"
CHAIN_ID="${CHAIN_ID:-dev}"
ADDR="${ADDR:-g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76}"
SUFFIX="${SUFFIX:-/v1}"
OP_KEY="${OP_KEY:-operator}"
W1_KEY="${W1_KEY:-witness1}"
W2_KEY="${W2_KEY:-witness2}"
W3_KEY="${W3_KEY:-witness3}"
BUYER_KEY="${BUYER_KEY:-buyer}"
SELLER_ADDR="${SELLER_ADDR:-g1selleraddress}"

GT_PKG="gno.land/r/${ADDR}/groundtruth${SUFFIX}"
CC_PKG="gno.land/r/${ADDR}/coldchain${SUFFIX}"

cur_height() {
  curl -s "$RPC/status" | python3 -c 'import sys,json;print(json.load(sys.stdin)["result"]["sync_info"]["latest_block_height"])'
}

echo "1) Registering sensor cold-insulin-01 (temp_c/mC, minInterval=0, minWitnesses=3)..."
gnokey maketx call -pkgpath "$GT_PKG" -func RegisterSensor \
  -args "cold-insulin-01" -args "temp_c" -args "mC" -args "0" -args "3" \
  -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"

echo "2) Bonding 3 staked witness addresses (1 GNOT each, owner-admitted)..."
for KEY in "$W1_KEY" "$W2_KEY" "$W3_KEY"; do
  W_ADDR=$(gnokey list | awk -v k="$KEY" '$0 ~ k {print $NF}' | head -n1)
  gnokey maketx call -pkgpath "$GT_PKG" -func RegisterWitness \
    -args "cold-insulin-01" -args "$W_ADDR" -send 1000000ugnot \
    -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"
done

echo "3) Compliant 2-block window while 3-witness quorum is intact -> PAID_SELLER..."
H1=$(cur_height)
H2=$((H1 + 1))
until [ "$(cur_height)" -ge "$H2" ]; do sleep 1; done

for H in "$H1" "$H2"; do
  gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "cold-insulin-01" -args "4100" -args "$H" -args "1" -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W1_KEY"
  gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "cold-insulin-01" -args "4300" -args "$H" -args "1" -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W2_KEY"
  gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "cold-insulin-01" -args "15000" -args "$H" -args "1" -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W3_KEY"
done

gnokey maketx call -pkgpath "$CC_PKG" -func OpenShipment \
  -args "cold-insulin-01" -args "$SELLER_ADDR" -args "2000" -args "8000" -args "0" -args "$H1" -args "$H2" \
  -send 5000000ugnot -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$BUYER_KEY"

gnokey maketx call -pkgpath "$CC_PKG" -func Settle \
  -args "1" -gas-fee 1000000ugnot -gas-wanted 60000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"

echo "4) Excursion 2-block window (>8000 mC) -> REFUNDED_BUYER..."
H3=$(cur_height)
H4=$((H3 + 1))
until [ "$(cur_height)" -ge "$H4" ]; do sleep 1; done

for H in "$H3" "$H4"; do
  gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "cold-insulin-01" -args "9400" -args "$H" -args "2" -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W1_KEY"
  gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "cold-insulin-01" -args "9500" -args "$H" -args "2" -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W2_KEY"
  gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "cold-insulin-01" -args "9350" -args "$H" -args "2" -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W3_KEY"
done

gnokey maketx call -pkgpath "$CC_PKG" -func OpenShipment \
  -args "cold-insulin-01" -args "$SELLER_ADDR" -args "2000" -args "8000" -args "0" -args "$H3" -args "$H4" \
  -send 5000000ugnot -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$BUYER_KEY"

gnokey maketx call -pkgpath "$CC_PKG" -func Settle \
  -args "2" -gas-fee 1000000ugnot -gas-wanted 60000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"

echo "5) Witness 3 equivocates on h=$H4 -> conflict stored -> coordinate-only DisputeEquivocation slash..."
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading \
  -args "cold-insulin-01" -args "18900" -args "$H4" -args "99" \
  -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W3_KEY"

W3_ADDR=$(gnokey list | awk -v k="$W3_KEY" '$0 ~ k {print $NF}' | head -n1)
gnokey maketx call -pkgpath "$GT_PKG" -func DisputeEquivocation \
  -args "cold-insulin-01" -args "$W3_ADDR" -args "$H4" \
  -gas-fee 1000000ugnot -gas-wanted 10000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"
