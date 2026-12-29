# Library for Waves Node Rest API

## Testing transaction broadcasts

Run `pnpm test --runInBand test/api-node/ml-dsa.spec.ts` with Docker running. The tests use `wavesplatform/waves-private-node:v1.7.0` to confirm transfers signed with ML-DSA-44, ML-DSA-65, ML-DSA-87, and a combination of Curve25519 and ML-DSA-44.

If you set `NODE_URL`, use a disposable private node with the test genesis accounts and Ride V10 (feature 27) active. The test setup funds accounts and broadcasts transactions.

## Funding the matcher tests

The [matcher integration tests](test/tools/matcher/matcher.spec.ts) use a shared account on Waves Testnet. If `pnpm test` reports “Not enough tradable balance” for WAVES, send 1 testnet WAVES to this address and rerun the tests once the transfer is confirmed.

```text
3MxhTY7cuPFJibGHcYogpviQipZdc5yeLCu
```

**Testnet only.** The account seed is public in the test fixture. Never send real funds to this account.
