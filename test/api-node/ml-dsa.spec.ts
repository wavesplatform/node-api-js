import { ml_dsa44, ml_dsa65, ml_dsa87 } from '@noble/post-quantum/ml-dsa.js';
import { libs, mlDsaSignTx, setScript, transfer } from '@waves/waves-transactions';
import { create } from '../../src';
import { CHAIN_ID, MASTER_ACCOUNT, NODE_URL } from '../_state';

const api = create(NODE_URL);
const cases = [
    { level: 44, algorithm: ml_dsa44, index: 0 },
    { level: 65, algorithm: ml_dsa65, index: 0 },
    { level: 87, algorithm: ml_dsa87, index: 0 },
    { level: 44, algorithm: ml_dsa44, index: 1 },
] as const;

it.each(cases)('confirms an ML-DSA-$level transfer with proof at index $index', async ({ level, algorithm, index }) => {
    const seed = libs.crypto.randomSeed();
    const { publicKey, secretKey } = algorithm.keygen();
    const curveCheck = index === 1 ? 'sigVerify(tx.bodyBytes, tx.proofs[0], tx.senderPublicKey) &&' : '';
    const { script } = await api.utils.fetchCompileCode(`{-# STDLIB_VERSION 10 #-}
        ${curveCheck} mlDsa${level}Verify(tx.bodyBytes, tx.proofs[${index}], base64'${libs.crypto.base64Encode(publicKey)}')`);

    const funding = transfer({
        recipient: libs.crypto.address(seed, CHAIN_ID),
        amount: 3000000,
    }, MASTER_ACCOUNT.SEED);
    await api.tools.transactions.wait(await api.transactions.broadcast(funding));

    const verifier = setScript({ chainId: CHAIN_ID, script }, seed);
    await api.tools.transactions.wait(await api.transactions.broadcast(verifier));

    const tx = transfer({
        senderPublicKey: libs.crypto.publicKey(seed),
        recipient: MASTER_ACCOUNT.ADDRESS,
        amount: 1,
        fee: 1000000,
    }, index === 1 ? seed : undefined);
    const signed = mlDsaSignTx(tx, secretKey, level);
    expect(signed.proofs[index]).toMatch(/^base64:/);

    const sent = await api.transactions.broadcast(signed);
    expect(sent.proofs).toEqual(signed.proofs);
    await api.tools.transactions.wait(sent);
    const confirmed = await api.transactions.fetchInfo(signed.id);
    expect(confirmed).toMatchObject({ id: signed.id, proofs: signed.proofs });
}, 60000);
