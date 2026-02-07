import express from 'express';
import { getExpenditures, addExpenditure, deleteExpenditure } from '../controllers/expenditureController.js';

const router = express.Router();

router.get('/', getExpenditures);
router.post('/', addExpenditure);
router.delete('/:id', deleteExpenditure);

export default router;
