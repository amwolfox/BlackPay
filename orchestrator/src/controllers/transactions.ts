import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { publishTransferRequested } from '../rabbit';
import { saveTransaction } from '../db';
const router = Router();
router.post('/', async (req, res) => {
  const { fromService, toService, amount } = req.body;
  if (!fromService || !toService || !amount) return res.status(400).send('missing');
  const txId = uuidv4();
  await saveTransaction(txId, fromService, toService, amount);
  await publishTransferRequested({ txId, fromService, toService, amount, timestamp: new Date().toISOString() });
  res.status(202).json({ txId, status: 'PENDING' });
});
export default router;
