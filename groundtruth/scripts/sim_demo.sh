#!/usr/bin/env bash
set -euo pipefail

# Groundtruth 2-minute demo script using gnokey against local gnodev or onyx-1.
# Usage:
#   RPC=https://rpc.onyx.testnets.gno.land:443 CHAIN_ID=onyx-1 ADDR=g1... ./scripts/sim_demo.sh

RPC="${RPC:-http://127.0.0.1:26657}"
CHAIN_ID="${CHAIN_ID:-dev}"
ADDR="${ADDR:-g1replacewithyouraddress}"
OP_KEY="${OP_KEY:-operator}"
W1_KEY="${W1_KEY:-witness1}"
W2_KEY="${W2_KEY:-witness2}"
W3_KEY="${W3_KEY:-witness3}"
BUYER_KEY="${BUYER_KEY:-buyer}"
SELLER_ADDR="${SELLER_ADDR:-g1selleraddress}"

GT_PKG="gno.land/r/${ADDR}/groundtruth"
CC_PKG="gno.land/r/${ADDR}/coldchain"

cur_height() {
  curl -s "$RPC/status" | python3 -c 'import sys,json;print(json.load(sys.stdin)["result"]["sync_info"]["latest_block_height"])'
}

echo "1) Registering sensor insulin-fridge-1 (minInterval=0, minWitnesses=3)..."
gnokey maketx call -pkgpath "$GT_PKG" -func RegisterSensor \
  -args "insulin-fridge-1" -args "temp_c" -args "mC" -args "0" -args "3" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"

echo "2) Bonding 3 witnesses (1 GNOT each, owner-admitted)..."
for KEY in "$W1_KEY" "$W2_KEY" "$W3_KEY"; do
  W_ADDR=$(gnokey list | awk -v k="$KEY" '$0 ~ k {print $3}' | head -n1)
  gnokey maketx call -pkgpath "$GT_PKG" -func RegisterWitness \
    -args "insulin-fridge-1" -args "$W_ADDR" -send 1000000ugnot \
    -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"
done

HEIGHT=$(cur_height)
echo "3) Submitting multi-witness readings at height $HEIGHT..."
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading \
  -args "insulin-fridge-1" -args "4100" -args "$HEIGHT" -args "1" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W1_KEY"

gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading \
  -args "insulin-fridge-1" -args "4300" -args "$HEIGHT" -args "1" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W2_KEY"

gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading \
  -args "insulin-fridge-1" -args "15000" -args "$HEIGHT" -args "1" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W3_KEY"

echo "4) Witness 3 submits conflicting reading -> O(1) equivocation slash..."
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading \
  -args "insulin-fridge-1" -args "4200" -args "$HEIGHT" -args "2" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$W3_KEY"

W3_ADDR=$(gnokey list | awk -v k="$W3_KEY" '$0 ~ k {print $3}' | head -n1)
gnokey maketx call -pkgpath "$GT_PKG" -func DisputeEquivocation \
  -args "insulin-fridge-1" -args "$W3_ADDR" -args "$HEIGHT" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"

echo "5) Opening and settling coldchain shipment..."
START_H=$(cur_height)
END_H=$((START_H + 2))
gnokey maketx call -pkgpath "$CC_PKG" -func OpenShipment \
  -args "insulin-fridge-1" -args "$SELLER_ADDR" -args "2000" -args "8000" -args "0" -args "$START_H" -args "$END_H" \
  -send 5000000ugnot -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$BUYER_KEY"

until [ "$(cur_height)" -ge "$END_H" ]; do sleep 1; done

gnokey maketx call -pkgpath "$CC_PKG" -func Settle \
  -args "1" -gas-fee 1000000ugnot -gas-wanted 60000000 -chainid "$CHAIN_ID" -remote "$RPC" -broadcast "$OP_KEY"
