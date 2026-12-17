# Groundtruth

**Attested real-world measurements on Gno.land — and a cold-chain shipment that refunds itself when the temperature proof says it spoiled.**

Built for the **Gnome Tavern Hackathon** on **Gno.land (`onyx-1`)** against `gnolang/gno` `v1.8.1` (commit `296f29ac3a70e2110bdc84c0975aa43625b31132`).

## Judge Quickstart

**Mainnet status (`gnoland-1`):** All three `MsgAddPackage` transactions (`p/attest`, `r/groundtruth/v1`, `r/coldchain/v1`) were funded and confirmed on `gnoland-1` (`success: true`, heights `2341859`, `2341864`, `2341868`), and are currently parked in `gnoland-1` inert state pending GovDAO/organizer activation. Full live interactive `gnoweb` UI and seeded TXs are running on `onyx-1` below.

* **Live Feed (`onyx-1`):** [groundtruth/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1) (`1` sensor, `2` `ACTIVE` + `1` `SLASHED` witness)
* **Live Escrow (`onyx-1`):** [coldchain/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1) (`#1 PAID_SELLER`, `#2 REFUNDED_BUYER`)
* **Key TXs ([onyx1_seeded.log](evidence/onyx1_seeded.log)):** `PAID_SELLER` `4wqRo6ei...` | `REFUNDED_BUYER` `v4ZYx2/c...` | `DisputeEquivocation` slash `6aUE6eig...`
* **Data Provenance:** Live readings are **simulated demo/test readings** submitted via `gnokey` from separate witness keys; witness admission is owner-gated.

## Live `onyx-1` Deployment

* **Pure package (`p/attest`):** `gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest` (TX `wcilqPKpKmWRzdEhrhuwnaxRCiEwvuwk9JYM7Y9RsMw=`, height `1879760`)
* **Feed realm (`r/groundtruth/v1`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1) (TX `JnFOpSinTc6GVK66GqGcD/2wXc+3sNekTLjdwERfFys=`, height `1882106`)
* **Escrow realm (`r/coldchain/v1`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1) (TX `YZzSB14iv1GKu13x3/3w4QycprJZJaW+N1/poa1V2P4=`, height `1882110`)

### Mainnet Submission (`gnoland-1`)

All three packages were broadcast and confirmed on `gnoland-1` mainnet (`success: true`, indexed on `indexer.gno.land`), currently parked in `gnoland-1` inert state pending GovDAO/organizer activation:

* **`p/attest`:** `gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest` (height `2341859`, TX `HS1fBqqqyksXef+/z/slp/jTc7bfz9VkiEDBRr9ufaw=`)
* **`r/groundtruth/v1`:** `gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1` (height `2341864`, TX `i6InmSOC++lA+OJbK6mg/Wq6xBW7Rc8IrLPp4wr7Dtw=`)
* **`r/coldchain/v1`:** `gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1` (height `2341868`, TX `qatbdGP1/6oDE1GlwiDE+IXNPC81Io0GXvAs1QZ2JNM=`)

## Architecture

```
p/<addr>/groundtruth/attest   (pure package, zero state, zero floats)
├── Slot{SensorID, Witness, Height}.Key()   // length-prefixed keyed lookup
├── Reading.Digest()                        // canonical SHA-256 commitment
├── IsEquivocation(prev, next)              // replay-safe conflict detection
├── MedianInt64(values)                     // bounded (<=31) overflow-free median
├── BatchRoot(digests)                      // bounded (<=32) Merkle root
└── CountExcursions(values, min, max)       // threshold breach counter

r/<addr>/groundtruth          (multi-witness feed realm)
├── RegisterSensor / RegisterWitness        // bonded ugnot witness staking
├── SubmitReading / SubmitBatch             // caller-bound ingestion + batch commitment
├── DisputeEquivocation                     // keyed AVL lookup (O(log n)) + 20% bounty
├── GetFeedSnapshot / Aggregate             // bounded window median, quorum, digest
└── Render                                  // gnoweb Markdown + Unicode series chart

r/<addr>/coldchain            (parametric escrow consumer)
├── OpenShipment                            // validates temp_c/mC + locks ugnot (<=64 blocks)
├── Settle                                  // permissionless CEI payout/fail-closed refund
└── Render                                  // live shipment status table
```

## Import `p/attest` in 5 Lines

Other Gno realms (prediction markets, parametric insurance, supply-chain escrows) can import `attest` directly:

```go
import "gno.land/p/<addr>/groundtruth/attest"

med, ok := attest.MedianInt64([]int64{4100, 4300, 15000}) // 4300 mC
excursions := attest.CountExcursions([]int64{med}, 2000, 8000)
```

## Threat Model ("What This Does Not Trust")

* **Owner-funded stake for registered witness addresses:** `RegisterWitness` is gated to the sensor's `Owner`, who bonds `1_000_000 ugnot` per address. Operational independence of keys/devices is an off-chain assumption.
* **Single lying witness address:** Rejected by per-height witness median (`Aggregate` requires `MinWitnesses` quorum; with 3 staked witness addresses, 1 outlier cannot move the median). Groundtruth makes witness-submitted readings tamper-evident and economically accountable.
* **Equivocating witness:** Caught via keyed AVL lookup (`O(log n)`) on `(sensorID, witnessAddr, height)`; a second conflicting digest stores the conflict pair (never overwrites) and coordinate-only `DisputeEquivocation` slashes the witness's bonded `ugnot` without framing risk.
* **Partial feed loss & unresolved conflicts (fail-closed):** `coldchain.Settle` requires **>= 50% of window blocks** (`samples * 2 >= windowBlocks`, `MaxShipmentWindow = 64`), intact witness quorum, and **zero unresolved equivocation conflicts**. Tradeoff: brief gaps under 50% are tolerated while >50% outage, zero samples, or any unresolved conflict refunds the buyer without locking escrow.
* **Floating-point non-determinism:** All values are `int64` milli-units (`mC`), and `MedianInt64` uses lower-middle for even counts.
* **Unbounded gas/storage:** Witness counts are capped at `31`, Merkle batch commitments (`SubmitBatch`) at `32`, `Aggregate` windows at `256` blocks, `coldchain` shipment windows at `64` blocks, `Render` at `20` rows, and `MaxHeightDrift` at `64` blocks (~4 minutes at `onyx-1`'s measured ~16 blocks/min rate).
* **Immutable feed history (G1):** There is intentionally no `DeleteSensor` or reading-overwrite entrypoint—evidence cannot be erased after submission.

## Business Use Cases (Tier 1 Live, Tiers 2–5 Extensions)

1. **Tier 1 — Cold-Chain Pharmaceutical Escrow (Live Demo):** Insulin/biologics shipments (`2–8 °C` compliance) with automatic `ugnot` refunds on temperature excursions.
2. **Tier 2 — Agricultural Commodity Escrow:** Multi-metric (`temp_c` + `humidity`) provenance for coffee, cocoa, or wine shipments.
3. **Tier 3 — Parametric Frost Insurance:** Vineyards/farms settle policies directly from `groundtruth.Aggregate` + `p/attest` (retention importer target).
4. **Tier 4 — Data Center SLA Penalty Escrow:** Rolling-window thermal SLA enforcement.
5. **Tier 5 — Solar Carbon Credit Attestation (Roadmap):** Verifiable kWh generation proofs for corporate/DAO credit buyers.

See [FAQ_AND_USE_CASES.md](FAQ_AND_USE_CASES.md) for the full judge/product FAQ (2-vs-3 witness math, fail-closed outage handling, and detailed Tier 1–5 specs).

## Validation & Known Limitations

* **`onyx-1` Testnet Validation:** Verified live `/v1` deployment, `Render("")`, `PAID_SELLER` (`4wqRo6ei...`), `REFUNDED_BUYER` (`v4ZYx2/c...`), and coordinate-only `DisputeEquivocation` slash + `200000ugnot` bounty (`6aUE6eig...`). See [onyx1_deployment.log](evidence/onyx1_deployment.log) and [onyx1_seeded.log](evidence/onyx1_seeded.log).
* **Local `gnodev` E2E (`chain-id: dev`):** Validated unit/realm suites (`make test`) and full anti-framing / balance-delta flows. See [E2E_PHASES_REPORT.md](evidence/E2E_PHASES_REPORT.md), [e2e_phases_0_to_5.log](evidence/e2e_phases_0_to_5.log), and [tight_checks_1_2_3.log](evidence/tight_checks_1_2_3.log).

**Known limitations:**
* Banker transfers (`banker.BankerTypeRealmSend`) are active and verified on both `onyx-1` and `gnodev` for seller payouts, buyer refunds, and direct 20% disputer bounties.
* `SubmitBatch` stores a Merkle root commitment for off-chain auditability; `Aggregate` reads individual `SubmitReading` entries.
* Witness submissions are simulated via [scripts/seed_onyx_v1.sh](scripts/seed_onyx_v1.sh) (`onyx-1`) and [scripts/sim_demo.sh](scripts/sim_demo.sh) (`gnodev`); physical ESP32/SHT31 hardware integration is post-hackathon.
* `Render()` uses a fenced Unicode series chart rather than raw `<svg>` because `gnoweb v1.8.1` sanitizes inline `<svg>` tags.

## Local Testing

```bash
cd groundtruth
gno lint ./...
gno test -v ./...
```

## Deploy to `onyx-1`

1. Replace `g1replacewithyouraddress` in `gnomod.toml` and import paths with your `onyx-1` address.
2. Fund your key via `https://faucet.gno.land`.
3. Deploy in dependency order: `p/attest` → `r/groundtruth` → `r/coldchain` using `gnokey maketx addpkg --remote https://rpc.onyx.testnets.gno.land:443 --chainid onyx-1`.
4. Run `./scripts/sim_demo.sh` to seed live transactions and demonstrate equivocation slashing + cold-chain settlement.
