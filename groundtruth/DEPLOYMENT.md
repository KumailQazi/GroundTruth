# Groundtruth — `onyx-1` Deployment Guide (`gno v1.8.1`)

## 1. Verify Locally
```bash
make lint
make test
```

## 2. Create & Fund Key
```bash
make key KEY=deployer
```
Fund the printed `g1...` address at `https://faucet.gno.land`.

## 3. Set Your Namespace & Deploy in Dependency Order
```bash
export ADDR=g1yourfundedaddress
make paths ADDR=$ADDR
make test
make deploy-all KEY=deployer ADDR=$ADDR
```
Deployment order is strict: `p/<ADDR>/groundtruth/attest` → `r/<ADDR>/groundtruth` → `r/<ADDR>/coldchain`.

## 4. Query & Run Demo
```bash
make qrender ADDR=$ADDR
RPC=https://rpc.onyx.testnets.gno.land:443 CHAIN_ID=onyx-1 ADDR=$ADDR ./scripts/sim_demo.sh
```
