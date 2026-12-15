# Groundtruth

**Attested real-world measurements on Gno.land — and a cold-chain shipment that refunds itself when the temperature proof says it spoiled.**

Built for the **Gnome Tavern Hackathon** on **Gno.land (`onyx-1`)** against `gnolang/gno` `v1.8.1` (commit `296f29ac3a70e2110bdc84c0975aa43625b31132`).

## Live `onyx-1` Deployment

* **Pure package (`p/attest`):** `gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest` (TX `wcilqPKpKmWRzdEhrhuwnaxRCiEwvuwk9JYM7Y9RsMw=`, height `1879760`)
* **Feed realm (`r/groundtruth/v1`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1) (TX `JnFOpSinTc6GVK66GqGcD/2wXc+3sNekTLjdwERfFys=`, height `1882106`)
* **Escrow realm (`r/coldchain/v1`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1) (TX `YZzSB14iv1GKu13x3/3w4QycprJZJaW+N1/poa1V2P4=`, height `1882110`)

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

* **Single lying witness address:** Rejected by per-height witness median (`Aggregate` requires `MinWitnesses` quorum; with 3 staked witness addresses, 1 outlier cannot move the median). Note: Groundtruth makes witness-submitted readings tamper-evident and economically accountable; operational independence of the 3 keys/devices is an off-chain assumption.
* **Equivocating witness:** Caught via keyed AVL lookup (`O(log n)`) on `(sensorID, witnessAddr, height)`; a second conflicting digest stores the conflict pair (never overwrites) and coordinate-only `DisputeEquivocation` slashes the witness's bonded `ugnot` without framing risk.
* **Sybil witness flooding:** `RegisterWitness` is gated to the sensor's `Owner` (inherent limitation: a sensor owner who registers only their own keys controls that feed).
* **Replay attacks:** Identical `(ValueMilli, Nonce)` resubmissions in the same slot are treated as idempotent retries, not equivocation.
* **Partial feed loss & unresolved conflicts (fail-closed):** `coldchain.Settle` requires **>= 50% of window blocks** (`samples * 2 >= windowBlocks`, `MaxShipmentWindow = 64`), intact witness quorum, and **zero unresolved equivocation conflicts**; otherwise it refunds the buyer without locking escrow.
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

* **Local `gnodev` E2E (`chain-id: dev`):** Validated unit/realm suites (`make test`) and end-to-end transaction flows with real `ugnot` balance deltas (`+5000000ugnot` seller payout, `+5000000ugnot` buyer excursion & no-data refunds, `+98000ugnot` net disputer bounty). See [E2E_PHASES_REPORT.md](evidence/E2E_PHASES_REPORT.md), [e2e_phases_0_to_5.log](evidence/e2e_phases_0_to_5.log), and [tight_checks_1_2_3.log](evidence/tight_checks_1_2_3.log).
* **`onyx-1` Testnet Checks:** Verified live package deployment (`p/attest`, `r/groundtruth`, `r/coldchain`), `Render("")` via `vm/qeval`, and block rate (~16 blocks/min). See [onyx1_deployment.log](evidence/onyx1_deployment.log).

**Known limitations:**
* Banker transfers (`banker.BankerTypeRealmSend`) are active and verified on `gnodev` for seller payouts, buyer refunds, and direct 20% disputer bounties.
* `SubmitBatch` stores a Merkle root commitment for off-chain auditability; `Aggregate` reads individual `SubmitReading` entries.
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
