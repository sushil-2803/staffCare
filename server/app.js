import express from 'express';
import cors from 'cors';
import staffRoutes from './routes/staffRoutes.js';
import absenceRoutes from './routes/absenceRoutes.js';
import extraWorkRoutes from './routes/extraWorkRoutes.js';
import expenditureRoutes from './routes/expenditureRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/staff', staffRoutes);
app.use('/api/absences', absenceRoutes);
app.use('/api/extra-works', extraWorkRoutes);
app.use('/api/expenditures', expenditureRoutes);

// Centralized error handler
app.use(errorHandler);

export default app;
