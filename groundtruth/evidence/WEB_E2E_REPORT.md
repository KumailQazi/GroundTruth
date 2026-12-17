# Groundtruth Web (`groundtruth-web`) — End-to-End Verification Report

**Timestamp:** `2026-12-17T12:30+05:00`  
**Local Dev URL:** `http://localhost:5173/`  
**Live Vercel URL:** `https://groundtruth-web-navy.vercel.app`

---

## Summary of Checks

| # | Check | Target | Result |
|---|---|---|---|
| 1 | TypeScript + Vite production build (`npm run build`) | `groundtruth-web/` | **PASS** (`2.10s`, `0` errors) |
| 2 | ESLint (`npm run lint`) | `groundtruth-web/` | **PASS** (`0` errors) |
| 3 | Local Vite dev server | `http://localhost:5173/` | **PASS** (`HTTP 200`) |
| 4 | Vercel `/api/rpc` (`status`, `onyx-1`) | `https://groundtruth-web-navy.vercel.app/api/rpc` | **PASS** (`onyx-1`, height `1919395`) |
| 5 | Vercel `/api/rpc` (`vm/qrender`, `groundtruth/v1:sensor/cold-insulin-01`) | `onyx-1` | **PASS** (`1` sensor, `2 ACTIVE` + `1 SLASHED` witness) |
| 6 | Vercel `/api/rpc` (`vm/qrender`, `coldchain/v1:`) | `onyx-1` | **PASS** (`#1 PAID_SELLER`, `#2 REFUNDED_BUYER`) |
| 7 | Vercel `/api/rpc` (`status`, `gnoland-1`) | `gnoland-1` | **PASS** (`gnoland-1`, height `2343212`) |

---

## Raw Evidence Log
See [web_e2e.log](web_e2e.log) for full HTTP responses and decoded `vm/qrender` payloads.

## Scope Note
Read/query paths, build/lint, and serverless RPC proxying are verified end-to-end above. Adena browser-extension signing (`DoContract`) requires interactive confirmation in Chrome with the Adena extension unlocked.
