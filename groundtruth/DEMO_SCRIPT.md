# Groundtruth — 2-Minute Video Demo Script (6 Beats)

**Target Runtime:** 2:00 (120 seconds)  
**Environment:** Local `gnodev` (`gnoweb` on `http://127.0.0.1:8888`) or `onyx-1` (`https://rpc.onyx.testnets.gno.land:443`)  
**Packages & Realms:**
- `gno.land/p/<ADDR>/groundtruth/attest` (pure package)
- `gno.land/r/<ADDR>/groundtruth` (multi-witness feed realm)
- `gno.land/r/<ADDR>/coldchain` (parametric escrow realm)

---

## Pre-Recording Setup (Off-Camera)

Set shell variables so every command in the recording runs cleanly without pauses:

```bash
export RPC="http://127.0.0.1:26657"          # or https://rpc.onyx.testnets.gno.land:443
export CHAIN_ID="dev"                         # or onyx-1
export ADDR="g1yourdeployedaddress"
export GT_PKG="gno.land/r/${ADDR}/groundtruth"
export CC_PKG="gno.land/r/${ADDR}/coldchain"

export OP_KEY="operator"
export W1_KEY="witness1"
export W2_KEY="witness2"
export W3_KEY="witness3"
export BUYER_KEY="buyer"

export W1_ADDR=$(gnokey list | awk -v k="$W1_KEY" '$0 ~ k {print $3}' | head -n1)
export W2_ADDR=$(gnokey list | awk -v k="$W2_KEY" '$0 ~ k {print $3}' | head -n1)
export W3_ADDR=$(gnokey list | awk -v k="$W3_KEY" '$0 ~ k {print $3}' | head -n1)
export SELLER_ADDR=$(gnokey list | awk -v k="seller" '$0 ~ k {print $3}' | head -n1)
export BUYER_ADDR=$(gnokey list | awk -v k="$BUYER_KEY" '$0 ~ k {print $3}' | head -n1)
```

Split screen layout: **Terminal (left 55%)** + **Browser on `gnoweb` (right 45%)**.

---

## Beat 1 (0:00–0:20) — Hook & Three-Layer Architecture

### Terminal
```bash
cd /Users/imac/Documents/GNOMETAVERN/groundtruth
make lint && make test
```

### gnoweb
- Show `http://127.0.0.1:8888/r/${ADDR}/groundtruth` (empty state: `Registered sensors: 0`).

### Talking Points
> "Real-world IoT and cold-chain escrows usually trust a single gateway—if it lies or gets spoofed, the contract pays out on fake data.  
> **Groundtruth** fixes this on Gno.land with three clean layers: `p/attest` for pure integer commitments and medians, `r/groundtruth` for bonded multi-witness feeds with O(1) equivocation slashing, and `r/coldchain` for permissionless parametric shipment escrow."

---

## Beat 2 (0:20–0:40) — Sensor Registration & 3-Witness Staking

### Terminal
```bash
# Register sensor with minWitnesses=3 for liar resistance (5 args)
gnokey maketx call -pkgpath "$GT_PKG" -func RegisterSensor \
  -args "insulin-fridge-1" -args "temp_c" -args "mC" -args "1" -args "3" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$OP_KEY"

# Sensor owner bonds 3 witnesses at MinWitnessStakeUgnot = 1,000,000 ugnot (1 GNOT each)
for W_ADDR in "$W1_ADDR" "$W2_ADDR" "$W3_ADDR"; do
  gnokey maketx call -pkgpath "$GT_PKG" -func RegisterWitness \
    -args "insulin-fridge-1" -args "$W_ADDR" -send 1000000ugnot \
    -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$OP_KEY"
done
```

### gnoweb
- Refresh `/r/${ADDR}/groundtruth`.
- Point out the **Sensor Table** (`insulin-fridge-1 | temp_c | mC | Witnesses: 3`) and **Witness Status** showing all three witnesses as **ACTIVE** with `Stake: 1000000 ugnot`.

### Talking Points
> "We register `insulin-fridge-1` in milli-degrees Celsius with a 3-witness quorum. Only the sensor owner can admit witnesses—preventing Sybil median attacks—and each witness bonds 1 GNOT."

---

## Beat 3 (0:40–1:00) — 3-Witness Median & Outlier Rejection

### Terminal
```bash
H=$(curl -s "$RPC/status" | sed -n 's/.*"latest_block_height":"\([0-9]*\)".*/\1/p')
H_NEXT=$((H + 1))

# Height H: W1=4100 mC (4.1C), W2=4300 mC (4.3C), W3=15000 mC (15.0C outlier)
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "insulin-fridge-1" -args "4100"  -args "$H" -args "1" -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$W1_KEY"
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "insulin-fridge-1" -args "4300"  -args "$H" -args "1" -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$W2_KEY"
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "insulin-fridge-1" -args "15000" -args "$H" -args "1" -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$W3_KEY"

# Height H+1: W1=4200 mC, W2=4400 mC (establishes a 2-block window [H, H+1])
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "insulin-fridge-1" -args "4200" -args "$H_NEXT" -args "1" -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$W1_KEY"
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading -args "insulin-fridge-1" -args "4400" -args "$H_NEXT" -args "1" -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$W2_KEY"
```

### gnoweb
- Refresh `/r/${ADDR}/groundtruth`.
- Point out the **Inline SVG Chart** (`renderSVG`) plotting the attested median series in cyan (`#38bdf8`) below the red threshold line (`#ef4444`).

### Talking Points
> "At height `H`, two honest witnesses report 4.1°C and 4.3°C while witness 3 tries to spoof 15.0°C. `attest.MedianInt64` uses pure overflow-free `int64` sorting—zero floating-point math—and locks in `4300 mC`. The single outlier cannot move the median."

---

## Beat 4 (1:00–1:25) — Anti-Framing `DisputeEquivocation` & 20% Bounty Slash

### Terminal
```bash
# Witness 3 submits a conflicting reading for the SAME (insulin-fridge-1, W3, H) slot
gnokey maketx call -pkgpath "$GT_PKG" -func SubmitReading \
  -args "insulin-fridge-1" -args "4200" -args "$H" -args "2" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$W3_KEY"
# Output: "CONFLICT_RECORDED: ready for dispute"

# Check disputer balance before, dispute using ONLY coordinates, then check balance after
gnokey query bank/balances/"$ADDR" --remote "$RPC"

gnokey maketx call -pkgpath "$GT_PKG" -func DisputeEquivocation \
  -args "insulin-fridge-1" -args "$W3_ADDR" -args "$H" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$OP_KEY"
# Output: "SLASHED: equivocation proven"

gnokey query bank/balances/"$ADDR" --remote "$RPC"
```

### gnoweb
- Refresh `/r/${ADDR}/groundtruth`.
- Point out `W3` flipped from **ACTIVE** to **SLASHED** | `Stake: 0 ugnot` | `Conflicts: 1`.

### Talking Points
> "Now witness 3 tries to rewrite history at height `H` with a different value and nonce. Identical replays are idempotent, but a differing SHA-256 `Digest()` in the same `Slot.Key()` records an on-chain conflict in O(1).  
> Notice `DisputeEquivocation` takes **only coordinates**—sensor, witness, and height. No caller can supply fake readings to frame an honest witness. The realm verifies the stored conflict, slashes witness 3's 1 GNOT stake, pays a **20% bounty (`200,000 ugnot`)** to the disputer, and locks 80% in the realm."

---

## Beat 5 (1:25–1:45) — ColdChain Escrow & Permissionless `Settle()` Balance Deltas

### Terminal
```bash
# Record pre-escrow balances for Buyer and Seller
gnokey query bank/balances/"$BUYER_ADDR" --remote "$RPC"
gnokey query bank/balances/"$SELLER_ADDR" --remote "$RPC"

# Buyer opens shipment #1: bounds [2000, 8000] mC, maxExcursions=0, window [H, H+1], escrow 5 GNOT
gnokey maketx call -pkgpath "$CC_PKG" -func OpenShipment \
  -args "insulin-fridge-1" -args "$SELLER_ADDR" -args "2000" -args "8000" -args "0" -args "$H" -args "$H_NEXT" \
  -send 5000000ugnot -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$BUYER_KEY"

# Permissionless Settle() once ChainHeight >= EndHeight (callable by anyone, e.g. OP_KEY)
gnokey maketx call -pkgpath "$CC_PKG" -func Settle \
  -args "1" -gas-fee 1000000ugnot -gas-wanted 5000000 -chainid "$CHAIN_ID" -remote "$RPC" "$OP_KEY"
# Output: "PAID_SELLER" (or "REFUNDED_BUYER" if excursions > 0 or <50% quorum coverage)

# Verify exact balance deltas after settlement
gnokey query bank/balances/"$BUYER_ADDR" --remote "$RPC"
gnokey query bank/balances/"$SELLER_ADDR" --remote "$RPC"
```

### gnoweb
- Open `http://127.0.0.1:8888/r/${ADDR}/coldchain`.
- Highlight the live table: Shipment `#1 | insulin-fridge-1 | [2000, 8000] mC | 5000000 ugnot | PAID_SELLER | Excursions: 0`.

### Talking Points
> "Next, `ColdChain` locks 5 GNOT from the buyer for a 2°C–8°C insulin shipment. Once the block window closes, **anyone** can call `Settle()`—it's completely permissionless.  
> `Settle()` reads `groundtruth.Aggregate()`, updates state before transferring coins (CEI), and enforces fail-closed coverage: if excursions exceed the cap or fewer than 50% of blocks meet quorum, the buyer is automatically refunded. Here, the 3-witness median stayed at 4.3°C, so the seller's balance jumps by `+5,000,000 ugnot`."

---

## Beat 6 (1:45–2:00) — Composability & Close

### Terminal / Code View
Show the 5-line import snippet in `README.md`:
```go
import "gno.land/p/<addr>/groundtruth/attest"

med, ok := attest.MedianInt64([]int64{4100, 4300, 15000}) // 4300 mC
excursions := attest.CountExcursions([]int64{med}, 2000, 8000)
```

### Talking Points
> "Any Gno realm—parametric insurance, prediction markets, or supply-chain escrows—can import `p/attest` in 5 lines for deterministic, tamper-evident measurements.  
> That's **Groundtruth** and **ColdChain**, built for `onyx-1` on `gno v1.8.1`. Thanks for watching."
