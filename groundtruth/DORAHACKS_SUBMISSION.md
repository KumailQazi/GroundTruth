# DoraHacks Submission — Copy-Paste Pack

* **Live DoraHacks Build:** `https://dorahacks.io/build/54942`
* **Form:** `https://dorahacks.io/hackathon/gnome-tavern`

---

## Left Sidebar Fields

* **Logo (`Upload Logo`):** Upload `groundtruth/evidence/groundtruth_logo.png`
* **Name of your Build:**
  ```text
  Groundtruth
  ```
* **Brief description of this Build:**
  ```text
  Attested real-world sensor measurements on Gno.land — and a cold-chain escrow that auto-refunds when temperature proof says it spoiled.
  ```
* **Tags:** `Go`, `Smart Contracts`, `Gno.land`, `Layer 1`, `DeFi`, `Oracle`, `Supply Chain`
* **GitHub Repo:**
  ```text
  https://github.com/KumailQazi/GroundTruth
  ```
* **Video (YouTube):**
  ```text
  https://youtu.be/wDPfXllsuwc
  ```
* **Website (Interactive Web App on Vercel):**
  ```text
  https://groundtruth-web-navy.vercel.app
  ```
* **Live `groundtruth/v1` Realm (`onyx-1`):**
  ```text
  https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1
  ```
* **Other (Live `coldchain/v1` Escrow Realm on `onyx-1`):**
  ```text
  https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1
  ```

---

## Describe your Build (Markdown Editor)

Copy and paste everything below the line into the right-hand Markdown editor:

---

## Mainnet Deployment (gnoland-1)

**Groundtruth is a multi-witness attestation primitive for Gno.land that turns physical sensor readings into economically enforceable on-chain state.**

**Demo Video (1:43):** [https://youtu.be/wDPfXllsuwc](https://youtu.be/wDPfXllsuwc) — narrated walkthrough of the live Safe Corridor dashboard, witness consensus, parametric escrow studio, and on-chain proof certificates.

Mainnet deployment link: https://gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1  
Mainnet realm or package path:
* `gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest` (**LIVE** on `gnoland-1`, height `2341859`, TX `HS1fBqqqyksXef+/z/slp/jTc7bfz9VkiEDBRr9ufaw=`)
* `gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1` (**LIVE** on `gnoland-1`, height `2341864`, TX `i6InmSOC++lA+OJbK6mg/Wq6xBW7Rc8IrLPp4wr7Dtw=`)
* `gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1` (confirmed `MsgAddPackage`, height `2341868`, TX `qatbdGP1/6oDE1GlwiDE+IXNPC81Io0GXvAs1QZ2JNM=`)

### Judge Verification (30 Seconds)
1. **Open Live Web App:** [https://groundtruth-web-navy.vercel.app/](https://groundtruth-web-navy.vercel.app/)
2. **See Safe Corridor & Time-Series Charts:** `#1 PAID_SELLER` (`4.3 °C`, green) and `#2 REFUNDED_BUYER` (`9.4 °C`, amber/red excursion).
3. **Click `Proof` on any Escrow Card:** Inspect the attestation certificate, verifying witnesses, settled TX hash, and PDF/JSON export.
4. **Verify On-Chain:** Switch between **`onyx-1`** (live populated demo, height `1882106`) and **`gnoland-1`** (live `groundtruth/v1` + mainnet TXs).

---

### The Problem
Across 280+ Gnome Tavern builds, zero entries ingest physical-world measurements into Gno.land. Meanwhile, real-world supply chains (like insulin and biologics requiring `2–8 °C` cold-chain transit) still rely on centralized IoT logs that can be edited after spoilage and require slow manual claims adjusters.

Gno.land's deterministic execution, transparent package imports, and `gnoweb` Markdown rendering make it the ideal chain for auditable physical-world oracles — no opaque off-chain compute required.

### How It Works
**Groundtruth** turns witness-submitted physical measurements into tamper-evident, economically accountable on-chain state on **Gno.land (`onyx-1`)**, with three cleanly separated components:

1. **`p/<addr>/groundtruth/attest` (Pure Gno Package):** Zero-state, float-free verification primitives—length-prefixed `(sensorID, witness, height)` slot keys, canonical SHA-256 `Reading.Digest()` (pinned test vector `03c25a2c`), replay-safe `IsEquivocation`, bounded `MedianInt64` (`<=31` witnesses), `BatchRoot` (`<=32` leaves), `ValidHeight`, and `CountExcursions`.
2. **`r/<addr>/groundtruth/v1` (Multi-Witness Feed Realm):** Owner-gated witness staking (`1,000,000 ugnot` minimum bond), per-witness `MinInterval` enforcement, immutable first-reading storage, conflict-pair recording on equivocation, coordinate-only `DisputeEquivocation(sensorID, witnessAddr, height)` slashing with a 20% disputer bounty, `GetFeedSnapshot()`, and `gnoweb` Markdown + Unicode series rendering.
3. **`r/<addr>/coldchain/v1` (Parametric Cold-Chain Escrow):** Validates `temp_c`/`mC` sensor metadata, locks `ugnot` escrow in `OpenShipment`, and provides permissionless CEI `Settle()` verifying `FeedSnapshot` identity, window (`<=64` blocks), quorum, and digest.

### Key Features
* **Outlier-Resistant 3-Witness Median:** With 3 staked witness addresses, 1 outlier reading (`15000 mC`) cannot move the integer median (`4300 mC`).
* **Anti-Framing Equivocation Slashing:** Conflicting submissions are stored in `conflicts` without overwriting the original reading. `DisputeEquivocation` accepts **coordinates only** (never caller-supplied values), making honest-witness framing impossible.
* **Fail-Closed Parametric Settlement:** `Settle()` automatically refunds the buyer (`REFUNDED_BUYER`) on temperature excursions, unresolved conflicts, lost witness quorum, or `<50%` block coverage—or pays the seller (`PAID_SELLER`) when compliant.
* **Reusable `p/attest` Primitive:** Any prediction market, insurance pool, or escrow realm can import `attest` in 5 lines.

### Business Use Cases (Tier 1 Live, Tiers 2–5 Extensions)
1. **Tier 1 — Cold-Chain Pharmaceutical Escrow (Live Demo):** Insulin, vaccines, and biologics shipped at `2–8 °C` with automatic `ugnot` payout (`PAID_SELLER`) or fail-closed refund (`REFUNDED_BUYER`) on excursions.
2. **Tier 2 — Agricultural Commodity Escrow:** Multi-metric provenance (`temp_c` + `humidity`) for green coffee, cocoa, or wine shipments (`temp_excursions <= T_max AND humidity_excursions <= H_max`).
3. **Tier 3 — Parametric Frost Insurance for Vineyards:** Crop/frost policies settle directly from `groundtruth.Aggregate` + `p/attest` (`excursionCount >= 3` below `-2 °C`) without slow manual claims adjusters.
4. **Tier 4 — Data Center Thermal SLA Penalty Escrow:** Rolling-window server room monitoring (`> 30 °C`) triggering automated per-incident SLA fee deductions.
5. **Tier 5 — Solar Carbon Credit Attestation (Post-Hackathon Roadmap):** Verifiable kWh generation proofs for corporate and DAO carbon credit buyers.

### Tech Stack
* **Smart Contracts:** Gno (`gnolang/gno` `v1.8.1`), `chain/runtime`, `chain/banker`, `gno.land/p/nt/avl/v0`, `gno.land/p/nt/ufmt/v0`
* **Interactive Web App:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Adena Wallet integration, deployed on Vercel with a serverless RPC proxy for seamless chain reads ([https://groundtruth-web-navy.vercel.app](https://groundtruth-web-navy.vercel.app))
* **Tooling & Testing:** `gno fmt`, `gno lint`, `gno test`, `gnodev`, `gnokey`, `gnoweb`
* **Simulator & Agent Skill:** `scripts/seed_onyx_v1.sh`, `scripts/sim_demo.sh`, `skills/groundtruth/SKILL.md`

### Hackathon Requirements & Live Deployment (`onyx-1`)
* **Pure Package (`p/attest`):** `gno.land/p/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/attest` (height `1879760`, TX `wcilqPKpKmWRzdEhrhuwnaxRCiEwvuwk9JYM7Y9RsMw=`)
* **Feed Realm (`r/groundtruth/v1`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/groundtruth/v1) (height `1882106`, TX `JnFOpSinTc6GVK66GqGcD/2wXc+3sNekTLjdwERfFys=`)
* **Escrow Realm (`r/coldchain/v1`):** [https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1](https://onyx.testnets.gno.land/r/g1dmgu5lnzlhp6397dq3zfw6pts33sm44evlnl76/coldchain/v1) (height `1882110`, TX `YZzSB14iv1GKu13x3/3w4QycprJZJaW+N1/poa1V2P4=`)
* **Live `onyx-1` Populated Evidence:**
  * `PAID_SELLER` (`5000000 ugnot` to seller): TX `4wqRo6eiLsAekjiW0uNSEzzCxqRMFj6AzkOmAAB90sI=` (height `1882164`)
  * `REFUNDED_BUYER` (`5000000 ugnot` to buyer): TX `v4ZYx2/cFo5hfHmqXRvEeewpw1ihrg3PEjS8WXCstfU=` (height `1882174`)
  * `DisputeEquivocation` slash + `200000 ugnot` bounty: TX `6aUE6eigg+C/0ZPzoMHMUtqZrvv+/8Nurd+0CMBGUvo=` (height `1882388`)
* **Data Provenance Note:** Live readings on `onyx-1` are simulated demo/test readings submitted via `gnokey` from separate witness accounts; physical ESP32/SHT31 hardware is post-hackathon.

### Team
* **Kumail Raza** — Data & Analytics Engineer with 10+ years of experience in finance and statistics, Microsoft Certified Azure AI & Data Engineer.
* **Marium Asif** — Learning Tool Developer and AI Engineer.
