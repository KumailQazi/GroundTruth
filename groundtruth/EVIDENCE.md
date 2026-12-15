# Groundtruth — Verification Evidence Log

**Toolchain of record:** `gno v1.8.1` (`gnolang/gno` commit `296f29ac3a70e2110bdc84c0975aa43625b31132`)  
**Target testnet:** `onyx-1` (`https://rpc.onyx.testnets.gno.land:443`)

---

## L0 / L1 / L2 / L5 — Static & Automated VM Test Suites

Ran `make fmt && make lint && make test`:
* `gno fmt ./p/attest ./r/groundtruth ./r/coldchain`: **PASS**
* `gno lint ./...`: **PASS (0 errors)**
* `grep -rn "float32\|float64" p r`: **PASS (`OK: no floats`)**
* `./p/attest` (**7/7 PASS**):
  * `TestSlotKeySeparatesFields` (delimiter + length-prefix collision resistance)
  * `TestEquivocation` (replay vs value flip vs nonce flip vs distinct witness)
  * `TestDigestBindsAllFieldsAndIsStable` (all 5 `Reading` fields)
  * `TestDigestCanonicalVector` (pinned SHA-256 prefix `03c25a2c`)
  * `TestMedianInt64Matrix` (odd, even lower-middle, single, empty, over-cap `32`, 1 liar, `MinInt64`/`MaxInt64`)
  * `TestBatchRootAndExcursionsMatrix` (empty reject, 3-leaf root, `[2000, 8000]` compliant vs `1999`/`8001` excursions)
  * `TestValidHeight` (height `0`, future, stale `< now-64`, boundaries)
* `./r/groundtruth` (**2/2 suites PASS**):
  * `TestRenderEmptyState`
  * `TestMultiWitnessMedianAndL2Matrix` (duplicate sensor, `minInterval < 0`, low stake, non-owner Sybil reject, duplicate witness, unregistered submit, future height, idempotent replay, 3-witness median rejecting `15000 mC` outlier, unbounded/empty `Aggregate` returning `ok=false`, anti-framing `DisputeEquivocation` abort, conflict preservation, 3rd-submission abort, coordinate-only slash, double-dispute abort, slashed-witness abort, SVG `Render`)
* `./r/coldchain` (**1/1 suite PASS**):
  * `TestColdChainL2Matrix` (`endHeight <= startHeight`, `minMilli > maxMilli`, zero escrow, unknown shipment, no-data fail-closed `REFUNDED_BUYER`, double-settle abort, boundary `excursions == MaxExcursions` → `PAID_SELLER`, `excursions == MaxExcursions + 1` → `REFUNDED_BUYER`)

---

## L3 — Local Chain (`gnodev`) End-to-End Money Test

Executed against `gnodev local` (`chain-id: dev`, `empty-blocks-interval: 1s`):

1. **Deployments (`addpkg`):**
   * `p/groundtruth/attest`: `GAS USED: 15849108`, `STORAGE DELTA: 8865 bytes` (`886500ugnot`)
   * `r/groundtruth`: TX `1tiUgt0NaERDIFlNZPD3uA57KRCnNZuFq/zy6jSkmHA=`
   * `r/coldchain`: TX `GmBIziM98dHF7ZaQRSwLxtjgNR5qqc0D/hJzCGcvEiM=`
2. **Empty `Render("")` Check:**
   * Returned `# Groundtruth — Attested Real-World Measurements` / `_No sensors registered yet._` (no nil-pointer panic).
3. **3-Witness Median (`Aggregate` `vm/qeval`):**
   * `w1=4100`, `w2=4300`, `w3=15000` (outlier) at height `46` → `Aggregate` returned `(4300 int64, 1 int, 0 int64, true bool)`.
4. **Equivocation + Anti-Framing + Bounty Delta:**
   * `w3` double-reported `4200` (nonce `2`) at height `46` → `"CONFLICT_RECORDED: ready for dispute"` (TX `qzxUXzzzjek1gztT68lIhxiWfsL9MpTRaD4mN45Hwpo=`).
   * `keeper` called `DisputeEquivocation` on honest `w1` → **aborted** (`VM panic: no equivocation conflict recorded for slot`).
   * `keeper` called `DisputeEquivocation` on `w3` (coordinates only, TX `KWLQQ8ux2j0bTpxZu68xkH3cgmNNUBK8F7y+82MLGQA=`) → **slashed `w3`**, keeper balance moved **`100000000ugnot -> 100098000ugnot`** (`+200000ugnot` 20% bounty minus `100000ugnot` gas fee and `2000ugnot` storage).
   * Subsequent `SubmitReading` from slashed `w3` → **rejected**.
5. **ColdChain Real Coin Movement (`OpenShipment` → `Settle`):**
   * **Before:** `buyer=100000000ugnot`, `seller=100000000ugnot`
   * `OpenShipment` (`5000000ugnot` escrow, TX `PKptAdOfJOby+ekgOxWzXVepMiFWl5ukNGuVmL2Yz3w=`): transferred `5000000ugnot` from buyer to `coldchain` realm (`g14fzjkqdt664zp798s7wgpj928zwcdwccsanlg7`).
   * `Settle(1)` (TX `xX7BOszspPDLMo7/CDm2HxqgAzbkLMOTcdAjEHHN9oE=`): returned `"PAID_SELLER"`, transferred `5000000ugnot` to seller.
   * **After:** `buyer=94644900ugnot`, `seller=105000000ugnot` (exact `+5000000ugnot` seller gain).
6. **Final `Render("")` Output:**
   * `groundtruth.Render("")` rendered both sensors, `w3` marked **`SLASHED`** (`Stake: 0 ugnot | Conflicts: 1`), and inline `<svg>`.
   * `coldchain.Render("")` rendered shipment `#1` as `PAID_SELLER`.

---

## L4 — `onyx-1` RPC & Block Time Measurement

* **Endpoint:** `https://rpc.onyx.testnets.gno.land:443/status`
* **Sample 1:** `2026-12-13T02:11:16Z` → Height `1820023`
* **Sample 2:** `2026-12-13T02:11:32Z` → Height `1820027`
* **Measured rate:** `4 blocks / 15s` (~3.75s/block, ~16 blocks/min) → `MaxHeightDrift = 64` provides a **~4-minute** writing window per reading.
