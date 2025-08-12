import express from 'express';
import bodyParser from 'body-parser';
import { initRabbit } from './rabbit';
import transactionsRouter from './controllers/transactions';
import { initDb } from './db';
import { startSagaListener } from './saga';
import cors from 'cors';


async function main() {
  await initDb();
  await initRabbit();
  startSagaListener();
  const app = express();

  // CORS configuration
  app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  }));

  // Handle preflight requests
  app.options('*', cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  }));


  app.use(bodyParser.json());


  app.use('/transactions', transactionsRouter);
  app.listen(5000, () => console.log('Orchestrator listening on 5000'));
}

main().catch(err => { console.error(err); process.exit(1); });
