import { Pool } from 'pg';
const pool = new Pool({
  host: process.env.PG_HOST || 'localhost', port: Number(process.env.PG_PORT || 5432),
  user: process.env.PG_USER || 'pguser', password: process.env.PG_PASS || 'pgpass',
  database: process.env.PG_DB || 'orch'
});
export async function initDb() {
  await pool.query(`CREATE TABLE IF NOT EXISTS transactions (tx_id uuid PRIMARY KEY, from_service text, to_service text, amount numeric, status text, created_at timestamptz default now())`);
  console.log('Orchestrator DB ready');
}
export async function saveTransaction(txId: string, from: string, to: string, amount: number) {
  await pool.query('INSERT INTO transactions(tx_id, from_service, to_service, amount, status) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING',
    [txId, from, to, amount, 'PENDING']);
}
export async function updateStatus(txId: string, status: string) {
  await pool.query('UPDATE transactions SET status=$1 WHERE tx_id=$2', [status, txId]);
}
