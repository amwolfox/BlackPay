import { getChannel, publish } from './rabbit';
import { updateStatus } from './db';
export function startSagaListener() {
  const ch = getChannel();
  ch.consume('orchestrator.q', async (msg) => {
    if (!msg) return;
    const key = msg.fields.routingKey;
    const obj = JSON.parse(msg.content.toString());
    try {
      if (key === 'transfer.requested') {
        const q = obj.fromService + '.commands';
        await ch.assertQueue(q, { durable: true });
        ch.sendToQueue(q, Buffer.from(JSON.stringify({ type: 'DEBIT', payload: { txId: obj.txId, amount: obj.amount, fromService: obj.fromService, toService: obj.toService } })), { persistent: true });
        await updateStatus(obj.txId, 'DEBIT_REQUESTED');
      } else if (key === 'debit.completed') {
        const q = obj.toService + '.commands';
        await ch.assertQueue(q, { durable: true });
        ch.sendToQueue(q, Buffer.from(JSON.stringify({ type: 'CREDIT', payload: { txId: obj.txId, amount: obj.amount, toService: obj.toService, fromService: obj.service } })), { persistent: true });
        await updateStatus(obj.txId, 'DEBITED');
      } else if (key === 'credit.completed') {
        await updateStatus(obj.txId, 'SUCCESS');
        await publish('notification', { txId: obj.txId, status: 'SUCCESS' });
      } else if (key === 'debit.failed' || key === 'credit.failed') {
        await updateStatus(obj.txId, 'FAILED');
        await publish('notification', { txId: obj.txId, status: 'FAILED', details: obj });
      }
    } catch (e) { console.error('saga error', e); }
    ch.ack(msg);
  });
}
