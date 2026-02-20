import express from 'express';
import { getExtraWorks, addExtraWork, deleteExtraWork } from '../controllers/extraWorkController.js';

const router = express.Router();

router.get('/', getExtraWorks);
router.post('/', addExtraWork);
router.delete('/:id', deleteExtraWork);

export default router;
