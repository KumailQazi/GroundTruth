# Groundtruth — Security & Business Use-Case Plan

## 1. Security Architecture & Threat Model (40% Technical Rubric)

### Implemented & Verified Controls (`gno v1.8.1`)
| Threat | Mitigation in Code | Verification Evidence |
|---|---|---|
| **Witness Framing** | `DisputeEquivocation(sensorID, witnessAddr, height)` takes **coordinates only** (no value/nonce args) and reads immutable `conflicts` state | L2 (`uassert.AbortsWithMessage`) + L3 (`gnodev` tx aborted on honest `w1`) |
| **Evidence Erasure** | `SubmitReading` never overwrites `readings` on conflict; stores `(First, Second)` in `conflicts` and aborts any 3rd submission | L2 (`TestMultiWitnessMedianAndL2Matrix` checks median unchanged at `4300`) |
| **Sybil Witness Flooding** | `RegisterWitness` is gated to `s.Owner` + requires `MinWitnessStakeUgnot` (`1_000_000 ugnot`) + `MaxWitnesses = 31` | L2 (`only sensor owner may register witnesses`) |
| **Single-Liar Manipulation** | `MinWitnesses` quorum (set to `3` for settlement sensors) + `attest.MedianInt64` (lower-middle, `int64` only, zero floats) | L1 (`TestOneLiarCannotMoveMedian`, `TestMedianInt64Matrix`) + L3 (`4300` despite `15000` outlier) |
| **Replay Attacks** | Length-prefixed `Slot.Key()` + canonical SHA-256 `Reading.Digest()` (`03c25a2c`); identical digest returns `"OK: idempotent replay"` | L1 (`TestSlotKeySeparatesFields`, `TestEquivocation`) + L2 |
| **Partial Feed Loss** | Fail-closed `coldchain.Settle`: refunds buyer if `!ok || samples == 0 || samples*2 < windowBlocks` (<50% coverage) | L2 (`TestColdChainL2Matrix`) + L3 (`REFUNDED_BUYER` on sparse window) |
| **Reentrancy / Double Payout** | Check-Effects-Interactions (`s.Settled = true` before `banker.SendCoins`), permissionless `Settle` | L2 (`shipment already settled`) + L3 (`PAID_SELLER` / `REFUNDED_BUYER` balance deltas) |
| **Gas / Storage Griefing** | `MaxBatchSize = 32`, `MaxHeightWindow = 256`, `MaxHeightDrift = 64` (~4 min on `onyx-1`), `MaxRenderRows = 20` | L1 (`TestValidHeight`) + L2 + L3 |

### Residual Risks & Mainnet Hardening Roadmap
1. **Sensor-Owner Collusion (Inherent Assumption):** A sensor owner who admits only their own witnesses controls that sensor's feed. *Mainnet fix:* Add DAO/multisig-governed witness allowlists for public/shared feeds.
2. **`Settle()` Gas Scaling:** L3 measured `38.4M` gas when `Aggregate()` scanned ~60 blocks across 3 witnesses. *Mainnet fix:* Cap `coldchain` shipment windows to `<= 64` blocks or verify `SubmitBatch` Merkle roots directly to keep `Settle()` under `10M` gas.
3. **`gnoweb v1.8.1` Sanitizer:** Live screenshot inspection (`groundtruth_gnoweb.png`) showed `gnoweb` strips raw `<svg>` tags. *Fix:* Add a fenced Unicode/ASCII sparkline in `Render()` so telemetry renders in every `gnoweb` client.
4. **80% Slashed Stake Allocation:** Currently 20% goes to the disputer and 80% remains locked in `r/groundtruth`. *Mainnet fix:* Route the 80% remainder to a parametric insurance reserve or burn address.

---

## 2. Business Use Cases & Retention Strategy ($10k Upfront + $30k Retention)

### Core Commercial Use Cases
1. **Cold-Chain Pharma & Perishables (`r/coldchain` — Built):**
   * *Problem:* Biologics, insulin, and fresh produce shipments suffer disputes over spoilage with centralized IoT logs that can be edited post-hoc.
   * *Solution:* Multi-witness temperature attestations + automatic `ugnot` escrow settlement (`2–8 °C` compliance) with zero claims adjusters.
2. **Oracle Primitive for Prediction Markets & DeFi (`p/<addr>/groundtruth/attest` — Retention Adopter Hook):**
   * *Target:* Pitch hackathon prediction markets (*Clarity*, *Verdict*, *Meridian*) to import `p/attest` for real-world weather, AQI, or node-uptime market resolution.
   * *Why it matters:* Directly satisfies the Retention Prize requirement: *"Adoption: at least one other project imports or uses it."*
3. **Parametric Weather & Micro-Insurance Pools (Month 3 Milestone):**
   * *Problem:* Smallholder farmers and event organizers lack affordable, instant-payout weather insurance.
   * *Solution:* Community-funded pools settle automatically from attested rainfall/temperature thresholds using the same `Aggregate()` + `Settle()` pattern.
4. **AI-Native Compliance & Audit Trails (`skills/groundtruth/SKILL.md` + `gnomcp`):**
   * *Problem:* Autonomous logistics and compliance agents need verifiable physical-world evidence, not unverified API JSON.
   * *Solution:* Agents query `r/groundtruth` via `gnomcp` and verify canonical `attest.Reading.Digest()` commitments off-chain (`03c25a2c` test vector).
5. **DePIN / Energy & RPC Uptime Metering (Month 6 Milestone):**
   * *Solution:* Bonded witnesses attest solar kWh or RPC uptime blocks on-chain for automated SLA rebates.

### Builder Retention Execution Plan (Month 3 & Month 6 Gates)
* **External Import (Gate: 1+ project):** Publish 5-line `p/attest` integration snippet and confirm 1+ partner realm in `#gnome-tavern-hackathon` before Dec 18.
* **Organic Unique Users (Gate: 50 by M3 / 100 by M6, zero team-funded wallets):** Launch a public *"Community Weather & Uptime Feed"* where independent node operators bond 1 GNOT to attest local weather/RPC metrics and community users open/settle micro-shipments or prediction markets.
* **Direct Realm Txs (Gate: 500 by M3 / 1,500 by M6):** Every reading, batch root, dispute, and settlement is a direct call to `r/groundtruth` or `r/coldchain`.
* **Community (Gate: 200 by M3 / 500 by M6 + 2 updates/month):** Bi-weekly engineering updates on X/Discord sharing live `gnoscan.io` tx stats, slash events, and hardware ESP32/SHT31 integration guides.
