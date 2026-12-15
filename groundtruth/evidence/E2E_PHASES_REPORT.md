# Groundtruth — End-to-End Protocol Test Report (Phases 0–5)

**Toolchain:** `gno v1.8.1` (`GNOROOT=/Users/imac/.gno/gno`)  
**Target:** Live `gnodev local` (`chain-id: dev`)  
**Verbatim Log:** [e2e_phases_0_to_5.log](e2e_phases_0_to_5.log)

| Phase | Test | Property Verified | Result |
|---|---|---|---|
| **0** | `0.1`–`0.4` | Chain status, funded balances, empty `Render("")` no-panic | **PASS** |
| **1** | `1.1`–`1.6` | Sensor registration, non-owner Sybil abort (`1.2`), duplicate witness abort (`1.5`), low-stake abort (`1.6`) | **PASS** |
| **2** | `2.1`–`2.6` | Ingestion, idempotent replay (`2.3`), future height abort (`2.4`), stale >64 height abort (`2.5`), unregistered witness abort (`2.6`) | **PASS** |
| **3** | `3.1`–`3.8` | Conflict stored without revert (`3.2`), original `4200 mC` preserved in `Render` (`3.3`), anti-framing abort on clean slot (`3.5`), coordinate-only slash (`3.6`), double-dispute abort (`3.7`), slashed witness submit abort (`3.8`) | **PASS** |
| **4** | `4.1`–`4.6` | Early settle abort (`4.2`), compliant `Settle(1)` → `PAID_SELLER` (`4.4`), seller balance **`100000000 -> 105000000ugnot`** (`4.5`), double-settle abort (`4.6`) | **PASS** |
| **5** | `5.1`–`5.5` | Excursion over cap (`2 > 1`) → `REFUNDED_BUYER` (`5.3`), zero-data window fail-closed → `REFUNDED_BUYER` (`5.5`) | **PASS** |

---

## Tight Verification Checks (14/14 Confirmed)

Verbatim log: [tight_checks_1_2_3.log](tight_checks_1_2_3.log)

1. **Check 1 — Conflict Non-Overwrite (Phase 3.3):** After `witnessB` submitted `4200` then conflicting `18900` at `h=41`, `Render("sensor/cold-insulin-01")` showed `h=41  ▃  4200 mC  [OK]` (no `18900`) and `Aggregate` returned `(4200 int64)`.
2. **Check 2 — Buyer Refund Balance Deltas (Phase 5.3 & 5.5):**
   * Phase 5.3 (excursion): `REFUNDED_BUYER` | buyer balance **`94644900ugnot -> 99644900ugnot`** (`+5000000ugnot`).
   * Phase 5.5 (no-data): `REFUNDED_BUYER` | buyer balance **`94195100ugnot -> 99195100ugnot`** (`+5000000ugnot`).
3. **Check 3 — Disputer 20% Bounty Transfer (Phase 3.6):** `DisputeEquivocation` moved disputer (`keeper`) balance **`100000000ugnot -> 100098000ugnot`** (`+200000ugnot` bounty minus `100000ugnot` gas fee and `2000ugnot` storage).
