---
name: groundtruth
description: Query, verify, and settle attested physical sensor measurements on Gno.land (onyx-1) using Groundtruth and p/attest.
---

# Groundtruth Agent Skill

Use this skill when an AI agent (via `gnomcp` or `gnokey`) needs to inspect physical-world sensor feeds, verify SHA-256 measurement commitments, check witness equivocation status, or trigger permissionless cold-chain settlement on Gno.land.

## Core Realms & Packages
- Pure verification package: `gno.land/p/<addr>/groundtruth/attest`
- Sensor feed & witness slash realm: `gno.land/r/<addr>/groundtruth`
- Parametric cold-chain escrow realm: `gno.land/r/<addr>/coldchain`

## Common Operations

1. **Read Live Sensor Dashboard & SVG Telemetry:**
   Query `Render("")` or `Render("sensor/<sensorID>")` on `gno.land/r/<addr>/groundtruth` via `gnomcp` or `gnoweb`.

2. **Compute/Verify Aggregate Window (Read-Only):**
   Call `Aggregate(sensorID, fromHeight, toHeight, minMilli, maxMilli)` -> returns `(medianMilli, sampleCount, excursionCount)`.
   - All temperatures are integer milli-degrees Celsius (`int64`, e.g., `4250` = `4.250 °C`).
   - `MedianInt64` uses lower-middle on even witness counts; no floating-point math is used anywhere.

3. **Catch & Slash Witness Equivocation:**
   When a witness submits two differing `(ValueMilli, Nonce)` commitments for the same `(sensorID, witnessAddr, height)` slot, the realm records the conflict pair on-chain. Any address can then call:
   `DisputeEquivocation(sensorID, witnessAddr, height)`
   to slash the witness's bonded `ugnot` stake from on-chain evidence and claim the 20% disputer bounty.

4. **Settle Cold-Chain Shipment (Permissionless):**
   Once `runtime.ChainHeight() >= endHeight`, any address can call `Settle(shipmentID)` on `gno.land/r/<addr>/coldchain` to release escrow to the seller or auto-refund the buyer.
