import express from 'express';
import { deleteSalaryPayment, getSalaryPayments, recordSalaryPayment } from '../controllers/salaryPaymentController.js';

const router = express.Router();

router.get('/', getSalaryPayments);
router.post('/', recordSalaryPayment);
router.delete('/:id', deleteSalaryPayment);

export default router;
