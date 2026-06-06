/* 
  THIS FILE IS FOR BACKEND REFERENCE ONLY.
  It shows how to set up the Express app with routes.
*/
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

const app = express();
app.use(cors());
app.use(express.json());

// Routes would be imported here
// app.use('/api/maids', maidRoutes);
// app.use('/api/absences', absenceRoutes);
// app.use('/api/extra-work', extraWorkRoutes);
// app.use('/api/salary', salaryRoutes);

const PORT = process.env.PORT || 5000;
// mongoose.connect(process.env.MONGODB_URI!).then(() => {
//   app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
// });

export default app;
