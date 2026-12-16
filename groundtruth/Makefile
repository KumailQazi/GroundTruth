# Groundtruth — Gno.land v1.8.1 (onyx-1) Makefile
#
#   make test
#   make key KEY=deployer
#   make paths ADDR=g1abc...
#   make deploy-all KEY=deployer ADDR=g1abc...
#   make qrender ADDR=g1abc...

GNO     ?= gno
GNOKEY  ?= gnokey
GNODEV  ?= gnodev

NET     ?= onyx-1
ifeq ($(NET),mainnet)
REMOTE  ?= https://rpc.gno.land:443
CHAINID ?= gnoland-1
else
REMOTE  ?= https://rpc.onyx.testnets.gno.land:443
CHAINID ?= onyx-1
endif
GASFEE  ?= 1000000ugnot
MAXDEP  ?= 200000000ugnot
SUFFIX  ?= /v1

.PHONY: help check-vars fmt lint test devnet key paths \
        deploy-p deploy-feed deploy-escrow deploy-all qrender

help:
	@echo "Groundtruth targets:"
	@echo "  fmt / lint / test        format, lint, test all packages and realms"
	@echo "  devnet                   local gnodev (gnoweb on :8888)"
	@echo "  key KEY=name             create a local gnokey keypair"
	@echo "  paths ADDR=g1...         rewrite deployer address in all sources"
	@echo "  deploy-p                 deploy p/<ADDR>/groundtruth/attest"
	@echo "  deploy-feed              deploy r/<ADDR>/groundtruth$(SUFFIX)"
	@echo "  deploy-escrow            deploy r/<ADDR>/coldchain$(SUFFIX)"
	@echo "  deploy-all               deploy all three in dependency order"
	@echo "  qrender ADDR=g1...       query r/<ADDR>/groundtruth$(SUFFIX) Render() gas-free"

check-vars:
	@test -n "$(KEY)"  || (echo "ERROR: set KEY=yourkeyname" && exit 1)
	@test -n "$(ADDR)" || (echo "ERROR: set ADDR=g1youraddress" && exit 1)

fmt:
	$(GNO) fmt ./p/attest ./r/groundtruth ./r/coldchain

lint:
	$(GNO) lint ./...

test:
	$(GNO) test -v ./...

devnet:
	$(GNODEV)

key:
	@test -n "$(KEY)" || (echo "ERROR: set KEY=yourkeyname" && exit 1)
	$(GNOKEY) add $(KEY)
	@echo "Fund your address at https://faucet.gno.land"

paths:
	@test -n "$(ADDR)" || (echo "ERROR: set ADDR=g1youraddress" && exit 1)
	@python3 -c 'import sys,re; addr=sys.argv[1]; files=["p/attest/gnomod.toml","r/groundtruth/gnomod.toml","r/coldchain/gnomod.toml","r/groundtruth/groundtruth.gno","r/groundtruth/groundtruth_test.gno","r/coldchain/coldchain.gno","r/coldchain/coldchain_test.gno"]; [open(f,"w").write(re.sub(r"g1[a-z0-9]{38}|g1replacewithyouraddress", addr, open(f).read())) for f in files]' "$(ADDR)"
	@echo "Updated module/import address to $(ADDR)"

deploy-p: check-vars
	$(GNOKEY) maketx addpkg --pkgdir ./p/attest \
	  --pkgpath "gno.land/p/$(ADDR)/groundtruth/attest" \
	  --max-deposit $(MAXDEP) --gas-fee $(GASFEE) --gas-wanted 50000000 \
	  --chainid $(CHAINID) --remote $(REMOTE) --broadcast $(KEY)

deploy-feed: check-vars
	$(GNOKEY) maketx addpkg --pkgdir ./r/groundtruth \
	  --pkgpath "gno.land/r/$(ADDR)/groundtruth$(SUFFIX)" \
	  --max-deposit $(MAXDEP) --gas-fee $(GASFEE) --gas-wanted 50000000 \
	  --chainid $(CHAINID) --remote $(REMOTE) --broadcast $(KEY)

deploy-escrow: check-vars
	$(GNOKEY) maketx addpkg --pkgdir ./r/coldchain \
	  --pkgpath "gno.land/r/$(ADDR)/coldchain$(SUFFIX)" \
	  --max-deposit $(MAXDEP) --gas-fee $(GASFEE) --gas-wanted 50000000 \
	  --chainid $(CHAINID) --remote $(REMOTE) --broadcast $(KEY)

deploy-all: deploy-p deploy-feed deploy-escrow

qrender:
	@test -n "$(ADDR)" || (echo "ERROR: set ADDR=g1youraddress" && exit 1)
	$(GNOKEY) query vm/qeval -data "gno.land/r/$(ADDR)/groundtruth$(SUFFIX).Render(\"\")" --remote $(REMOTE)
