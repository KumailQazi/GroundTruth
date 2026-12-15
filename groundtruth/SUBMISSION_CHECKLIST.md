# Groundtruth — DoraHacks Submission & Judging Checklist

## 1. Short Project Description (<= 280 Characters)

> **Copy-paste for DoraHacks tagline / summary (244 chars):**  
> Groundtruth: multi-witness attested physical measurements on Gno.land. Features keyed AVL lookup (O(log n)) anti-framing equivocation slashing, overflow-free int64 median aggregation, and ColdChain—a permissionless parametric escrow that auto-refunds spoiled shipments.

*(Character count: 244 / 280. Zero "Gno" prefix in project names.)*

---

## 2. DoraHacks Submission Checklist

- [ ] **Project Name:** `Groundtruth` (with `ColdChain` parametric escrow consumer — no "Gno" prefix)
- [ ] **Short Description:** 244-char summary above pasted into DoraHacks summary field
- [ ] **Repository Link:** Public GitHub URL pointing to `/groundtruth` with `README.md`, `DEPLOYMENT.md`, `Makefile`, `p/attest/`, `r/groundtruth/`, `r/coldchain/`
- [ ] **Network & Toolchain:** Explicitly state `Gno.land (onyx-1)` and `gnolang/gno v1.8.1` (`296f29ac3a70e2110bdc84c0975aa43625b31132`)
- [ ] **Live Deployment Addresses:** Replace `g1replacewithyouraddress` via `make paths ADDR=g1...`, run `make deploy-all KEY=deployer ADDR=g1...`, and paste deployed `pkgpath`s + `onyx-1` tx hashes
- [ ] **2-Minute Demo Video:** Recorded following `DEMO_SCRIPT.md` (6 beats, showing `RegisterSensor`, `RegisterWitness`, 3-witness `MedianInt64` outlier rejection, anti-framing `DisputeEquivocation` slash + 20% bounty, and permissionless `ColdChain.Settle()` balance deltas)
- [ ] **Verification Commands:** Confirm `make lint` and `make test` pass cleanly after final `make paths` substitution

---

## 3. 100-Point Rubric Alignment Matrix

### Technical (40%)
| Criterion | Code Evidence in `groundtruth/` | Status |
|---|---|---|
| Pure, reusable package (`p/attest`) | `p/attest/attest.gno`: zero state, zero floats, `int64` milli-units, `Slot.Key()` length-prefixed encoding, SHA-256 `Reading.Digest()`, `BatchRoot()` (`<=32`), `MedianInt64()` (`<=31`) | [x] |
| keyed AVL lookup (O(log n)) anti-framing equivocation slashing | `r/groundtruth/groundtruth.gno`: `SubmitReading` records `Conflict{First, Second}` on `attest.IsEquivocation`; `DisputeEquivocation(sensorID, witnessAddr, height)` accepts **only coordinates** (no user-supplied payloads) and pays `SlashBountyBps = 2000` (20%) via `banker.BankerTypeRealmSend` | [x] |
| Replay & Sybil protection | Identical `(ValueMilli, Nonce)` in same slot returns `"OK: idempotent replay"`; `RegisterWitness` restricts admission to `s.Owner` (`cur.Previous().Address() == s.Owner`) with `MinWitnessStakeUgnot = 1_000_000` | [x] |
| Bounded gas/storage & CEI safety | `MaxWitnesses = 31`, `MaxBatchSize = 32`, `MaxHeightWindow = 256`, `MaxHeightDrift = 64`; `ColdChain.Settle()` updates `s.Settled`, `s.RefundedBuyer` before `banker_.SendCoins()` and enforces fail-closed `samples*2 < windowBlocks` coverage | [x] |

### User Appeal (20%)
| Criterion | Code Evidence in `groundtruth/` | Status |
|---|---|---|
| Zero-dependency `gnoweb` UI | `r/groundtruth.Render()` serves live Markdown sensor table, witness `ACTIVE`/`SLASHED` status + stake/conflict counters, and inline `<svg>` time-series chart (`renderSVG`) | [x] |
| Clear parametric escrow status | `r/coldchain.Render()` displays shipment ID, sensor, height window, `[MinMilli, MaxMilli]` bounds, escrowed `ugnot`, `OPEN` / `PAID_SELLER` / `REFUNDED_BUYER` status, and excursion count | [x] |
| Permissionless settlement UX | Any party can call `ColdChain.Settle(shipmentID)` once `ChainHeight() >= EndHeight` without waiting on buyer/seller coordination | [x] |

### Creativity (20%)
| Criterion | Code Evidence in `groundtruth/` | Status |
|---|---|---|
| Composable oracle-to-escrow primitive | `p/attest` can be imported by any Gno realm in 5 lines; `ColdChain` proves end-to-end real-world utility (pharmaceutical cold-chain / perishables) | [x] |
| Economic alignment without off-chain arbiters | 20% disputer bounty + 80% realm-locked slash incentivizes third-party watchdogs to clean up equivocating gateways while preventing framing attacks | [x] |

### Docs & Demo (20%)
| Criterion | Artifact Evidence | Status |
|---|---|---|
| Clear README & threat model | `README.md` documents 3-layer architecture, 5-line `p/attest` import, and explicit "What This Does Not Trust" threat model | [x] |
| Reproducible deployment & CLI workflow | `DEPLOYMENT.md`, `Makefile` (`lint`, `test`, `paths`, `deploy-all`, `qrender`), and `scripts/sim_demo.sh` | [x] |
| Crisp 2-minute video script | `DEMO_SCRIPT.md` covers all 6 beats with exact `gnokey` commands, `gnoweb` views, and balance-delta verification | [x] |

---

## 4. Retention Outreach Template (`#gnome-tavern-hackathon`)

> **Channel:** `#gnome-tavern-hackathon` (Discord / Community)  
> **Goal:** Drive judge & builder engagement, showcase `p/attest` composability, and invite live `onyx-1` testing.

```markdown
Hey `#gnome-tavern-hackathon` builders & judges! 👋

We just shipped **Groundtruth** + **ColdChain** on Gno.land (`onyx-1`, `gno v1.8.1`) — an attested physical-measurement feed and parametric escrow that auto-refunds spoiled shipments.

**What makes it tick:**
- **3-Witness `int64` Median (`p/attest`):** Zero floats, overflow-free, rejects single-gateway outliers (`<= 31` witnesses).
- **Anti-Framing `DisputeEquivocation`:** keyed AVL lookup (O(log n)) slot-keyed conflict detection. Disputers pass *only coordinates* `(sensor, witness, height)`—no forged payloads—and earn a **20% bounty** from the slashed witness's `ugnot` stake.
- **Permissionless `ColdChain.Settle()`:** Anyone can trigger settlement after `EndHeight`; fail-closed 50% quorum coverage + CEI `banker` payout/refund.
- **Live `gnoweb` SVG:** Inline SVG time-series + witness status rendered directly from realm state.

**Try `p/attest` in your own realm in 5 lines:**
```go
import "gno.land/p/<addr>/groundtruth/attest"
med, ok := attest.MedianInt64([]int64{4100, 4300, 15000}) // 4300 mC
```

Repo & 1-command local check (`make lint && make test`): `<REPO_URL>`
2-minute demo video: `<VIDEO_URL>`

Would love feedback from anyone building prediction markets, parametric insurance, or RWA escrows on `onyx-1`!
```
