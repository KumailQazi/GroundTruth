# Groundtruth — FAQ & Business Use Cases

## Part 1: Business Use Cases (Tier 1 Live, Tiers 2–5 Roadmap)

Ranked by **2-minute demo clarity**, **economic realism**, and **fit with `p/attest` + `r/groundtruth`**.

### Tier 1: Cold-Chain Pharmaceutical Escrow (Live Demo — `r/coldchain`)

* **Use case:** Insulin, vaccines, or biologics shipped from distributor to pharmacy. Buyer escrows `ugnot`; seller ships with independent temperature loggers (`2–8 °C` / `2000–8000 mC`).
* **Why it wins:** Universally legible bounds, instant automatic refund on spoilage, zero claims adjusters, and real stake-slashing on witness equivocation.
* **Mechanism:** `OpenShipment` locks `ugnot` escrow; permissionless `Settle` checks `groundtruth.Aggregate` and pays the seller or refunds the buyer via `banker.SendCoins`.

### Tier 2: Agricultural Commodity Escrow (Coffee, Cocoa, Wine)

* **Use case:** A roaster in Berlin buys green coffee beans from a cooperative in Ethiopia (`< 25 °C` and `< 60%` relative humidity).
* **Technical fit:** `RegisterSensor` already accepts arbitrary `metric` and `unit` (`coffee-temp-01`, `coffee-hum-01`). Extending `r/coldchain` to evaluate `AND(temp_ok, humidity_ok)` handles multi-metric provenance.

### Tier 3: Parametric Frost Insurance for Vineyards *(Retention Import Target)*

* **Use case:** Vineyards buy automated frost protection (`< -2 °C` for `>= 3` windows overnight).
* **Technical fit:** One shared `r/groundtruth` sensor feed serves many policies. A separate insurance realm (`r/frostinsure`) imports `p/<addr>/groundtruth/attest` and reads `groundtruth.Aggregate` directly.

### Tier 4: Data Center SLA Penalty Escrow

* **Use case:** Colocation customers escrow monthly fees; rolling windows exceeding `30 °C` (`30000 mC`) trigger automatic per-incident SLA rebates.
* **Technical fit:** A rolling-window SLA realm queries `groundtruth.Aggregate` without modifying `p/attest`.

### Tier 5: Solar Carbon Credit Attestation *(Post-Hackathon Roadmap)*

* **Use case:** Rural microgrids attest kWh generation on-chain so DAO or corporate buyers only pay for verified carbon credits.

---

## Part 2: Judge & Product Owner FAQ

### 1. What is Gno / Gno.land?

**Gno.land** is a Layer 1 smart contract platform where contracts ("realms" and pure packages) are written in **Gno**, a deterministic subset of Go. **GNOT** (in micro-units `ugnot`) is the native token used to pay for deployment, storage deposits, and execution.

### 2. How do you know which sensor is lying if two sensors disagree?

**With only two sensors, you cannot mathematically determine which one is lying.**

* With an even count of 2, `attest.MedianInt64` deterministically returns the lower-middle value—meaning one low-biased liar could pull the median.
* **How Groundtruth solves it:** Settlement-critical sensors set `MinWitnesses = 3` (three staked witness addresses—operational independence depends on separate keys/devices). At `3` witnesses, two honest readings outvote one outlier (`[4200, 4300, 15000] → 4300 mC`).
* **Equivocation vs. Disagreement:** If a witness double-reports two different values for the *same* `(sensorID, witnessAddr, height)` slot, `SubmitReading` records both in `conflicts` (without overwriting the original reading) and `DisputeEquivocation` slashes their `ugnot` stake via keyed AVL lookup (`O(log n)`) using coordinates only.

### 3. What happens if war, power loss, or sabotage knocks sensors offline?

**If more than 50% of the shipment window loses quorum—or if zero readings arrive—the buyer is automatically refunded (fail-closed design).**

* `coldchain.Settle` requires **at least 50% block coverage** (`samples * 2 >= windowBlocks`, `MaxShipmentWindow = 64`), intact witness quorum, and zero unresolved conflicts. (A brief gap under 50% is tolerated while >50% outage refunds the buyer.)
* **Why:** If missing data paid the seller, a dishonest shipper could simply unplug loggers during a spoilage event and still collect payment. Fail-closed alignment forces the party controlling the hardware (the seller/shipper) to invest in redundant, tamper-resistant loggers and local buffering within the 64-block (`~4 min` on `onyx-1`) submission window.
* **Mitigations:** Multi-vendor 3-witness redundancy, local offline buffering + `SubmitBatch` Merkle roots, and optional force-majeure insurance overlays as a separate realm.

### 4. Why is there no `DeleteSensor` function?

By design: immutable sensor history guarantees that neither an operator nor a malicious witness can erase past readings or equivocation evidence.
