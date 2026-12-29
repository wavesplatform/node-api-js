import { commitToGeneration } from '@waves/waves-transactions';
import { MASTER_ACCOUNT, NETWORK_BYTE, NODE_URL } from '../_state';
import { create } from '../../src';

const api = create(NODE_URL);

it('Finality info', async () => {
    const finalityInfo = await api.finality.fetchFinalityInfo();

    const tx = await api.transactions.broadcast(commitToGeneration({
        chainId: NETWORK_BYTE,
        generationPeriodStart: finalityInfo.nextGenerationPeriod!.start,
    }, MASTER_ACCOUNT.SEED));

    await api.tools.transactions.wait(tx, { confirmations: 1 });

    const newFinality = await api.finality.fetchFinalityInfo();
    expect(newFinality.nextGenerators).toContainEqual({
        transactionId: tx.id,
        address: MASTER_ACCOUNT.ADDRESS
    });
}, 30000);
