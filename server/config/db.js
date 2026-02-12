import mongoose from 'mongoose';
import Staff from '../models/Staff.js';
import SalaryConfig from '../models/SalaryConfig.js';

export const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://localhost:27017/staffcare';
    console.log(`Connecting to MongoDB...`);
    await mongoose.connect(connStr);
    console.log('MongoDB connected successfully.');

    // Seeding logic
    const count = await Staff.countDocuments();
    if (count === 0) {
      console.log('No staff found in database. Seeding initial data...');
      
      const cook = new Staff({ name: 'Staff 1 (Cook)', type: 'COMPONENT_BASED' });
      const cleaner = new Staff({ name: 'Staff 2 (Cleaner)', type: 'FIXED' });
      
      await cook.save();
      await cleaner.save();

      const cookConfig = new SalaryConfig({
        staffId: cook._id,
        components: [
          { id: 'c1', name: 'Meal', monthlyRate: 4500 },
          { id: 'c2', name: 'Utensils', monthlyRate: 1500 },
          { id: 'c3', name: 'Breakfast', monthlyRate: 3000 }
        ]
      });

      const cleanerConfig = new SalaryConfig({
        staffId: cleaner._id,
        monthlySalary: 6000,
        components: []
      });

      await cookConfig.save();
      await cleanerConfig.save();

      console.log('Initial staff and salary configurations seeded successfully.');
    }
  } catch (err) {
    console.error('Error connecting to database:', err);
    process.exit(1);
  }
};
