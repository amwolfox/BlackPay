import express from 'express';
import bodyParser from 'body-parser';
import { initRabbit, startConsumer } from './rabbit';
import { initDb } from './db';
import cors from 'cors';

async function main() {
  await initDb();
  await initRabbit();
  startConsumer();
  const app = express();
  app.use(cors());
  app.use(bodyParser.json());
  app.get('/', (req, res) => res.send('SERVICE running'));
  app.get('/wallet/balance', async (req, res) => { const b = await (await import('./db')).getBalance(); res.json({ balance: b }); });
  const PORT = Number(process.env.PORT || 4000);
  app.listen(PORT, () => console.log(process.env.SERVICE_NAME, 'listening on', PORT));
}
main().catch(err => { console.error(err); process.exit(1); });
