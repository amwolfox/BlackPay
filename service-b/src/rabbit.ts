import amqp from 'amqplib';
import { applyDebit, applyCredit } from './db';
let channel: amqp.Channel;
export async function initRabbit() {
  const conn = await amqp.connect(process.env.RABBIT_URL || 'amqp://localhost:5672');
  channel = await conn.createChannel();
  await channel.assertExchange('events', 'topic', { durable: true });
  console.log(process.env.SERVICE_NAME, 'connected to RabbitMQ');
  return channel;
}
export function startConsumer() {
  const service = process.env.SERVICE_NAME || 'service-a';
  const q = service + '.commands';
  channel.assertQueue(q, { durable: true }).then(() => {
    channel.consume(q, async (msg) => {
      if (!msg) return;
      try {
        const obj = JSON.parse(msg.content.toString());
        const type = obj.type;
        const payload = obj.payload;
        if (type === 'DEBIT') {
          try { await applyDebit(payload.txId, payload.amount); channel.publish('events', 'debit.completed', Buffer.from(JSON.stringify({ txId: payload.txId, service: service, amount: payload.amount, toService: payload.toService })), { persistent: true }); }
          catch (e: any) { channel.publish('events', 'debit.failed', Buffer.from(JSON.stringify({ txId: payload.txId, service: service, reason: e.message })), { persistent: true }); }
        } else if (type === 'CREDIT' || type === 'COMPENSATE') {
          try { await applyCredit(payload.txId, payload.amount); channel.publish('events', 'credit.completed', Buffer.from(JSON.stringify({ txId: payload.txId, service: service, amount: payload.amount })), { persistent: true }); }
          catch (e: any) { channel.publish('events', 'credit.failed', Buffer.from(JSON.stringify({ txId: payload.txId, service: service, reason: e.message })), { persistent: true }); }
        }
      } catch (e) { console.error('bad message', e); }
      channel.ack(msg);
    });
  });
}
