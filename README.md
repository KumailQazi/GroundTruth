# Groundtruth

**Attested real-world measurements on Gno.land (`onyx-1`) — and a cold-chain shipment escrow that refunds itself when the temperature proof says it spoiled.**

Built for the **Gnome Tavern Hackathon** on `gnolang/gno` `v1.8.1` (`296f29ac3a70e2110bdc84c0975aa43625b31132`).

---

## Judge Quickstart (Verify in 60 Seconds)

1. **Open Live Web App (Vercel):** [https://groundtruth-web-navy.vercel.app](https://groundtruth-web-navy.vercel.app) — interactive Option B UI with Adena wallet integration, `°C` slider presets, SVG safe-band chart, exportable JSON/PDF attestation certificates, and `onyx-1` / `gnoland-1` toggle.
2. **Open Live Feed (`onyx-1`):** [groundtruth/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1) — shows `cold-insulin-01`, 3 staked witness addresses (`2` `ACTIVE`, `1` `SLASHED` with `Conflicts: 1`), and attested series.
2. **Open Live Escrow (`onyx-1`):** [coldchain/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1) — shows `#1 PAID_SELLER` (`0` excursions, `5000000 ugnot` paid) and `#2 REFUNDED_BUYER` (`2` excursions, `5000000 ugnot` refunded).
3. **Verify On-Chain TXs ([full log](groundtruth/evidence/onyx1_seeded.log)):**
   * `PAID_SELLER`: `4wqRo6eiLsAekjiW0uNSEzzCxqRMFj6AzkOmAAB90sI=` (height `1882164`)
   * `REFUNDED_BUYER`: `v4ZYx2/cFo5hfHmqXRvEeewpw1ihrg3PEjS8WXCstfU=` (height `1882174`)
   * `DisputeEquivocation` slash + `200000ugnot` bounty: `6aUE6eigg+C/0ZPzoMHMUtqZrvv+/8Nurd+0CMBGUvo=` (height `1882388`)
4. **Data Source & Trust Model:** All live readings on `onyx-1` are **simulated demo/test readings** submitted via `gnokey` from separate witness accounts (physical ESP32/SHT31 hardware is post-hackathon). Witness admission is gated to the sensor owner, so operational independence of keys/devices is an off-chain assumption.

---

## Live `onyx-1` Deployment

* **Pure Package (`p/attest`):** `gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest` ([TX `wcilqPKp...`](https://onyx.testnets.gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest), height `1879760`)
* **Feed Realm (`r/groundtruth/v1`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1) (TX `JnFOpSin...`, height `1882106`)
* **Escrow Realm (`r/coldchain/v1`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1) (TX `YZzSB14i...`, height `1882110`)

### Mainnet Submission (`gnoland-1`)

All three packages were broadcast and confirmed on `gnoland-1` mainnet (`success: true`, indexed on `indexer.gno.land`), currently parked in `gnoland-1` inert state pending GovDAO/organizer activation (full live interactive `gnoweb` UI and seeded TXs run on `onyx-1` above):

* **`p/attest`:** `gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest` (height `2341859`, TX `HS1fBqqqyksXef+/z/slp/jTc7bfz9VkiEDBRr9ufaw=`)
* **`r/groundtruth/v1`:** `gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1` (height `2341864`, TX `i6InmSOC++lA+OJbK6mg/Wq6xBW7Rc8IrLPp4wr7Dtw=`)
* **`r/coldchain/v1`:** `gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1` (height `2341868`, TX `qatbdGP1/6oDE1GlwiDE+IXNPC81Io0GXvAs1QZ2JNM=`)

---

## Demo Video (2-Minute Narrated Walkthrough)

* **Production Web App Demo (v2 UI on Vercel):** [YouTube (`https://youtu.be/wDPfXllsuwc`)](https://youtu.be/wDPfXllsuwc) · [groundtruth/evidence/groundtruth_app_demo.mp4](groundtruth/evidence/groundtruth_app_demo.mp4) (`1m 43s`, 1080p narrated walkthrough of `https://groundtruth-web-navy.vercel.app`: Safe Corridor & Time-Series charts, 3-witness consensus & slash, `°C` presets, Proof Certificate modal, and `gnoland-1` mainnet TXs)
* **Protocol / CLI Walkthrough:** [groundtruth/evidence/groundtruth_demo.mp4](groundtruth/evidence/groundtruth_demo.mp4) (`1m 56s`, 1080p narrated walkthrough covering 3-witness median, anti-framing `DisputeEquivocation`, 20% slash bounty, and `ColdChain` `PAID_SELLER` / `REFUNDED_BUYER` balance deltas)
* **Video Script:** [groundtruth/DEMO_SCRIPT.md](groundtruth/DEMO_SCRIPT.md)

---

## Live `onyx-1` Evidence (`gnoweb`)

| Live `onyx-1` Feed (`groundtruth/v1`) | Live `onyx-1` Escrow (`coldchain/v1`) | Local `gnodev` Slash View |
|---|---|---|
| ![Onyx-1 Groundtruth Feed](groundtruth/evidence/onyx1_groundtruth.png) | ![Onyx-1 ColdChain Escrow](groundtruth/evidence/onyx1_coldchain.png) | ![Local Slashed Witness](groundtruth/evidence/groundtruth_uc_gnoweb.png) |

---

## How It Works (Visual Workflow)

![Groundtruth Architecture & Cold-Chain Escrow Flow](groundtruth/evidence/groundtruth_architecture.jpg)

```mermaid
flowchart LR
    W["3 Bonded Witnesses\n(1 GNOT stake each)"] -->|"SubmitReading\n(milli-Celsius int64)"| GT["r/groundtruth/v1\nMulti-Witness Feed"]
    GT -->|"Pure verification"| ATT["p/attest\nSHA-256 Digest + Median"]
    GT -->|"Conflicting digest\nstored without overwrite"| CONF["DisputeEquivocation\n(coordinates only)"]
    CONF -->|"Slash liar stake"| BOUNTY["20% Disputer Bounty"]
    GT -->|"GetFeedSnapshot\n(quorum + coverage >= 50%)"| CC["r/coldchain/v1\nParametric Escrow"]
    CC -->|"0 excursions in 2-8 C"| PAID["PAID_SELLER"]
    CC -->|"Excursion or fail-closed"| REF["REFUNDED_BUYER"]
```

## Architecture

```text
groundtruth/
├── p/attest/                  Pure package: length-prefixed Slot keys, SHA-256 Digest(),
│                              MedianInt64 (<=31, no floats), BatchRoot (<=32), ValidHeight
├── r/groundtruth/             Multi-witness feed realm: owner-gated RegisterWitness,
│                              conflict storage, coordinate-only DisputeEquivocation, Render()
├── r/coldchain/               Parametric escrow: OpenShipment, permissionless CEI Settle()
│                              verifying FeedSnapshot (identity, quorum, digest, finalized state)
├── scripts/sim_demo.sh        gnokey demo & simulator script
├── skills/groundtruth/        skills.sh / gnomcp agent skill
└── evidence/                  L0-L5 test logs, balance deltas, and gnoweb screenshots
```

## Quickstart

```bash
cd groundtruth
make lint
make test
```

## Documentation & Proof

* **License:** [MIT](LICENSE)
* **Live `onyx-1` Evidence Log:** [groundtruth/evidence/onyx1_seeded.log](groundtruth/evidence/onyx1_seeded.log) (`PAID_SELLER` TX `4wqRo6ei...`, `REFUNDED_BUYER` TX `v4ZYx2/c...`, `SLASHED` + `200000ugnot` bounty TX `6aUE6eig...`)
* **Full Project README:** [groundtruth/README.md](groundtruth/README.md)
* **FAQ & Business Use Cases (Tiers 1–5):** [groundtruth/FAQ_AND_USE_CASES.md](groundtruth/FAQ_AND_USE_CASES.md)
* **Security & Business Plan:** [groundtruth/SECURITY_AND_BUSINESS_PLAN.md](groundtruth/SECURITY_AND_BUSINESS_PLAN.md)
* **Verification Evidence:** [groundtruth/EVIDENCE.md](groundtruth/EVIDENCE.md) | [E2E Phases Report](groundtruth/evidence/E2E_PHASES_REPORT.md) | [Test Results](groundtruth/evidence/test_results.txt)
* **Demo Script & Checklist:** [groundtruth/DEMO_SCRIPT.md](groundtruth/DEMO_SCRIPT.md) | [groundtruth/SUBMISSION_CHECKLIST.md](groundtruth/SUBMISSION_CHECKLIST.md)
