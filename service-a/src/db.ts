import { Pool } from 'pg';
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || 'pguser',
  password: process.env.DB_PASS || 'pgpass',
  database: process.env.DB_NAME || 'wallet_a'
});
export async function initDb() {
  await pool.query(`CREATE TABLE IF NOT EXISTS wallets (id text PRIMARY KEY, balance numeric)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS transactions (tx_id uuid PRIMARY KEY, tx_type text, amount numeric, status text, created_at timestamptz default now())`);
  const initBal = Number(process.env.INIT_BALANCE || 1000);
  await pool.query(`INSERT INTO wallets(id,balance) VALUES('main', $1) ON CONFLICT (id) DO NOTHING`, [initBal]);
  console.log('Wallet DB ready for', process.env.SERVICE_NAME);
}
export async function getBalance() { const r = await pool.query('SELECT balance FROM wallets WHERE id=$1', ['main']); return r.rows[0] ? Number(r.rows[0].balance) : 0; }
export async function applyDebit(txId: string, amount: number) {
  const existing = await pool.query('SELECT status FROM transactions WHERE tx_id=$1', [txId]);
  if (existing.rowCount) return existing.rows[0].status === 'COMPLETED';
  await pool.query('BEGIN');
  try {
    const balR = await pool.query('SELECT balance FROM wallets WHERE id=$1 FOR UPDATE', ['main']);
    const balance = Number(balR.rows[0].balance);
    if (balance < amount) throw new Error('INSUFFICIENT_FUNDS');
    const newBal = balance - amount;
    await pool.query('UPDATE wallets SET balance=$1 WHERE id=$2', [newBal, 'main']);
    await pool.query('INSERT INTO transactions(tx_id, tx_type, amount, status) VALUES($1,$2,$3,$4)', [txId, 'DEBIT', amount, 'COMPLETED']);
    await pool.query('COMMIT');
    return true;
  } catch (e) { await pool.query('ROLLBACK'); throw e; }
}
export async function applyCredit(txId: string, amount: number) {
  const existing = await pool.query('SELECT status FROM transactions WHERE tx_id=$1', [txId]);
  if (existing.rowCount) return existing.rows[0].status === 'COMPLETED';
  await pool.query('BEGIN');
  try {
    const balR = await pool.query('SELECT balance FROM wallets WHERE id=$1 FOR UPDATE', ['main']);
    const balance = Number(balR.rows[0].balance);
    const newBal = balance + amount;
    await pool.query('UPDATE wallets SET balance=$1 WHERE id=$2', [newBal, 'main']);
    await pool.query('INSERT INTO transactions(tx_id, tx_type, amount, status) VALUES($1,$2,$3,$4)', [txId, 'CREDIT', amount, 'COMPLETED']);
    await pool.query('COMMIT');
    return true;
  } catch (e) { await pool.query('ROLLBACK'); throw e; }
}
