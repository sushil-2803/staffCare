import express from 'express';
import cors from 'cors';
import staffRoutes from './routes/staffRoutes.js';
import absenceRoutes from './routes/absenceRoutes.js';
import extraWorkRoutes from './routes/extraWorkRoutes.js';
import expenditureRoutes from './routes/expenditureRoutes.js';
import salaryPaymentRoutes from './routes/salaryPaymentRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (allowedOrigins.includes('*') || !origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error('Not allowed by CORS'));
  }
}));
app.use(express.json());

// API Routes
app.use('/api/staff', staffRoutes);
app.use('/api/absences', absenceRoutes);
app.use('/api/extra-works', extraWorkRoutes);
app.use('/api/expenditures', expenditureRoutes);
app.use('/api/salary-payments', salaryPaymentRoutes);

// Centralized error handler
app.use(errorHandler);

export default app;
