import express from 'express';
import { getAbsences, addAbsence, deleteAbsence } from '../controllers/absenceController.js';

const router = express.Router();

router.get('/', getAbsences);
router.post('/', addAbsence);
router.delete('/:id', deleteAbsence);

export default router;
