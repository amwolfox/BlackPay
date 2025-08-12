import amqp from 'amqplib';
let channel: amqp.Channel;
export async function initRabbit() {
  const conn = await amqp.connect(process.env.RABBIT_URL || 'amqp://localhost:5672');
  channel = await conn.createChannel();
  await channel.assertExchange('events', 'topic', { durable: true });
  await channel.assertQueue('orchestrator.q', { durable: true });
  await channel.bindQueue('orchestrator.q', 'events', '#');
  console.log('Orchestrator connected to RabbitMQ');
}
export function getChannel() { return channel; }
export async function publish(routing: string, payload: any) {
  channel.publish('events', routing, Buffer.from(JSON.stringify(payload)), { persistent: true });
}
export async function publishTransferRequested(p: any) { await publish('transfer.requested', p); }
