# Groundtruth

**Attested real-world measurements on Gno.land — and a cold-chain shipment that refunds itself when the temperature proof says it spoiled.**

Built for the **Gnome Tavern Hackathon** on **Gno.land (`onyx-1`)** against `gnolang/gno` `v1.8.1` (commit `296f29ac3a70e2110bdc84c0975aa43625b31132`).

## Live `onyx-1` Deployment

* **Pure package (`p/attest`):** `gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest` (TX `wcilqPKpKmWRzdEhrhuwnaxRCiEwvuwk9JYM7Y9RsMw=`, height `1879760`)
* **Feed realm (`r/groundtruth`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth) (TX `uI0aGUdohQdHW/fVtuu3sPOfwdqmyvyRh5xEUptndIY=`, height `1879764`)
* **Escrow realm (`r/coldchain`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain) (TX `HhzDILuSwAbjzRz4H2pBnaUk9fqkxKbjIr/EZkbBELg=`, height `1879769`)

## Architecture

```
p/<addr>/groundtruth/attest   (pure package, zero state, zero floats)
├── Slot{SensorID, Witness, Height}.Key()   // length-prefixed O(1) slot key
├── Reading.Digest()                        // canonical SHA-256 commitment
├── IsEquivocation(prev, next)              // replay-safe conflict detection
├── MedianInt64(values)                     // bounded (<=31) overflow-free median
├── BatchRoot(digests)                      // bounded (<=32) Merkle root
└── CountExcursions(values, min, max)       // threshold breach counter

r/<addr>/groundtruth          (multi-witness feed realm)
├── RegisterSensor / RegisterWitness        // bonded ugnot witness staking
├── SubmitReading / SubmitBatch             // caller-bound witness ingestion
├── DisputeEquivocation                     // O(1) lookup + 20% bounty slash
├── Aggregate                               // bounded window median + excursions
└── Render                                  // gnoweb Markdown + inline SVG chart

r/<addr>/coldchain            (parametric escrow consumer)
├── OpenShipment                            // buyer locks ugnot against bounds
├── Settle                                  // permissionless CEI payout/refund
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

* **Single lying gateway:** Rejected by per-height witness median (`Aggregate` requires `MinWitnesses` quorum; with 3 witnesses, 1 liar cannot move the median).
* **Equivocating witness:** Caught in `O(1)` via `(sensorID, witnessAddr, height)` slot keying; a second conflicting digest stores the conflict pair (never overwrites) and coordinate-only `DisputeEquivocation` slashes the witness's bonded `ugnot` without framing risk.
* **Sybil witness flooding:** `RegisterWitness` is gated to the sensor's `Owner` (inherent limitation: a sensor owner who registers only their own witnesses controls that feed).
* **Replay attacks:** Identical `(ValueMilli, Nonce)` resubmissions in the same slot are treated as idempotent retries, not equivocation.
* **Partial feed loss (fail-closed):** `coldchain.Settle` requires at least 50% of window blocks (`samples * 2 >= windowBlocks`) to have valid witness quorum; otherwise it refunds the buyer.
* **Floating-point non-determinism:** All values are `int64` milli-units (`mC`), and `MedianInt64` uses lower-middle for even counts.
* **Unbounded gas/storage:** Witness counts are capped at `31`, Merkle batches at `32`, `Aggregate` windows at `256` blocks, `Render` at `20` rows, and `MaxHeightDrift` at `64` blocks (~4 minutes at `onyx-1`'s measured ~16 blocks/min rate).
* **Immutable feed history (G1):** There is intentionally no `DeleteSensor` or reading-overwrite entrypoint—evidence cannot be erased after submission.

## Business Use Cases (Tier 1 Live, Tiers 2–5 Extensions)

1. **Tier 1 — Cold-Chain Pharmaceutical Escrow (Live Demo):** Insulin/biologics shipments (`2–8 °C` compliance) with automatic `ugnot` refunds on temperature excursions.
2. **Tier 2 — Agricultural Commodity Escrow:** Multi-metric (`temp_c` + `humidity`) provenance for coffee, cocoa, or wine shipments.
3. **Tier 3 — Parametric Frost Insurance:** Vineyards/farms settle policies directly from `groundtruth.Aggregate` + `p/attest` (retention importer target).
4. **Tier 4 — Data Center SLA Penalty Escrow:** Rolling-window thermal SLA enforcement.
5. **Tier 5 — Solar Carbon Credit Attestation (Roadmap):** Verifiable kWh generation proofs for corporate/DAO credit buyers.

See [FAQ_AND_USE_CASES.md](FAQ_AND_USE_CASES.md) for the full judge/product FAQ (2-vs-3 witness math, fail-closed outage handling, and detailed Tier 1–5 specs).

## Validation & Known Limitations

All **16 security and settlement properties** were validated end-to-end on `gnodev` (`gno v1.8.1`) with real on-chain balance deltas (`+5000000ugnot` seller payout, `+5000000ugnot` buyer excursion & no-data refunds, `+98000ugnot` net disputer bounty after gas/storage):
* [E2E_PHASES_REPORT.md](evidence/E2E_PHASES_REPORT.md)
* [e2e_phases_0_to_5.log](evidence/e2e_phases_0_to_5.log)
* [tight_checks_1_2_3.log](evidence/tight_checks_1_2_3.log)

**Known limitations:**
* Banker transfers (`banker.BankerTypeRealmSend`) are active and verified for seller payouts, buyer refunds, and direct 20% disputer bounties.
* The hardware gateway is simulated via [scripts/sim_demo.sh](scripts/sim_demo.sh); physical ESP32/SHT31 integration is post-hackathon.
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
