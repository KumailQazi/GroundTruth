# Groundtruth — Security & Business Use-Case Validation Report

**Toolchain:** `gno v1.8.1` (`GNOROOT=/Users/imac/.gno/gno`)  
**Environment:** Live `gnodev local` (`chain-id: dev`, `gnoweb` at `http://127.0.0.1:8888`)

---

## 1. Security Use-Case Matrix

| ID | Security Use Case | Test Action | Observed Result | Status |
|---|---|---|---|---|
| **UC-SEC-1** | **Anti-Framing** | `keeper` called `DisputeEquivocation("cold-insulin-01", w1, H0+3)` on honest witness `w1` | Aborted (`no equivocation conflict recorded for slot`) | **PASS** |
| **UC-SEC-2** | **Evidence Preservation & Slash** | `w3` double-reported `18900 mC` on occupied slot `H0+3`; `keeper` called coordinate-only `DisputeEquivocation` | `SubmitReading` returned `"CONFLICT_RECORDED: ready for dispute"`; `DisputeEquivocation` returned `"SLASHED: equivocation proven"`; `keeper` balance `99693000ugnot -> 99791000ugnot` | **PASS** |
| **UC-SEC-3** | **Sybil Witness Gating** | Non-owner `keeper` called `RegisterWitness` on `cold-insulin-01` | Aborted (`only sensor owner may register witnesses`) | **PASS** |
| **UC-SEC-4** | **Outlier / Single-Liar Resistance** | `w1=4200`, `w2=4300`, `deployer=15000` submitted on `cold-insulin-02` at `H0+1` | `Aggregate` returned `(4300 int64, 1 int, 0 int64, true bool)` — outlier rejected | **PASS** |
| **UC-SEC-5** | **Replay Idempotency** | `w1` re-submitted identical `(4100, nonce=4)` at `H0+3` | Returned `"OK: idempotent replay"` without conflict or slash | **PASS** |

---

## 2. Business Use-Case Matrix

| ID | Business Use Case | Test Action | Observed Result | Status |
|---|---|---|---|---|
| **UC-BIZ-1** | **Compliant Cold-Chain Shipment** | `cold-insulin-02` (`175..178`, 4/4 blocks, 1 excursion `[9400 mC]`, `MaxExcursions=1`) → `Settle(4)` | `"PAID_SELLER"`; seller balance **`100000000ugnot -> 105000000ugnot`** (`+5000000ugnot`) | **PASS** |
| **UC-BIZ-2** | **Spoiled Cold-Chain Auto-Refund** | `cold-insulin-02` (`175..178`, 1 excursion > `MaxExcursions=0`) → `Settle(5)` | `"REFUNDED_BUYER"`; `5000000ugnot` returned to buyer | **PASS** |
| **UC-BIZ-3** | **Partial-Gap Fail-Closed Protection** | `cold-insulin-02` (`165..178`, 4/14 blocks = 28% < 50% threshold) → `Settle(6)` | `"REFUNDED_BUYER"`; fail-closed refund to buyer | **PASS** |
| **UC-BIZ-4** | **Weather / Prediction-Market Oracle** | `weather-karachi-01` (`28500`, `28700`, `28400` mC across 3 witnesses) | `Aggregate` returned `(28500 int64, 1 int, 0 int64, true bool)` | **PASS** |

---

## 3. Screenshot Evidence (`gnoweb`)

* [groundtruth_uc_gnoweb.png](groundtruth_uc_gnoweb.png) — Multi-sensor registry (`cold-insulin-01`, `weather-karachi-01`, `cold-insulin-02`) and `cold-insulin-01` showing `2` `ACTIVE` witnesses + `1` **`SLASHED`** witness (`Stake: 0 ugnot | Conflicts: 1`).
* [groundtruth_chart_gnoweb.png](groundtruth_chart_gnoweb.png) — `r/.../groundtruth:sensor/cold-insulin-02` detail view showing `3` `ACTIVE` witnesses and the rendered temperature series (`3800`, `4300`, `9400 [EXCURSION]`, `4100 mC`).
* [coldchain_uc_gnoweb.png](coldchain_uc_gnoweb.png) — `r/.../coldchain` showing `#4 PAID_SELLER`, `#5 REFUNDED_BUYER` (excursion), and `#6 REFUNDED_BUYER` (partial-gap fail-closed).
