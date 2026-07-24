import Staff from '../models/Staff.js';
import SalaryConfig from '../models/SalaryConfig.js';
import Absence from '../models/Absence.js';
import ExtraWork from '../models/ExtraWork.js';
import Expenditure from '../models/Expenditure.js';
import SalaryPayment from '../models/SalaryPayment.js';

export const getStaff = async (req, res, next) => {
  try {
    const staff = await Staff.find().lean();
    // Map _id to id for frontend compatibility
    const mappedStaff = staff.map(s => ({ ...s, id: s._id.toString() }));
    res.json(mappedStaff);
  } catch (err) {
    next(err);
  }
};

export const getConfigs = async (req, res, next) => {
  try {
    const configs = await SalaryConfig.find().lean();
    const mappedConfigs = configs.map(c => ({ ...c, staffId: c.staffId.toString() }));
    res.json(mappedConfigs);
  } catch (err) {
    next(err);
  }
};

export const addStaff = async (req, res, next) => {
  try {
    const { name, type } = req.body.staff;
    const { components, monthlySalary, noLeaveBonusEnabled } = req.body.config;

    const newStaff = new Staff({ name, type });
    await newStaff.save();

    const newConfig = new SalaryConfig({
      staffId: newStaff._id,
      monthlySalary: type === 'FIXED' ? Number(monthlySalary) : undefined,
      noLeaveBonusEnabled: Boolean(noLeaveBonusEnabled),
      components: type === 'COMPONENT_BASED' ? components : []
    });
    await newConfig.save();

    res.status(201).json({
      ...newStaff.toObject(),
      id: newStaff._id.toString()
    });
  } catch (err) {
    next(err);
  }
};

export const updateStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, type } = req.body.staffUpdates;
    const { components, monthlySalary, noLeaveBonusEnabled } = req.body.configUpdates;

    const updatedStaff = await Staff.findByIdAndUpdate(id, { name, type }, { new: true });
    if (!updatedStaff) {
      return res.status(404).json({ success: false, error: 'Staff member not found' });
    }

    const configUpdates = {
      monthlySalary: type === 'FIXED' ? Number(monthlySalary) : undefined,
      noLeaveBonusEnabled: Boolean(noLeaveBonusEnabled),
      components: type === 'COMPONENT_BASED' ? components : []
    };

    await SalaryConfig.findOneAndUpdate(
      { staffId: id },
      configUpdates,
      { new: true, upsert: true }
    );

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

export const deleteStaff = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deletedStaff = await Staff.findByIdAndDelete(id);
    if (!deletedStaff) {
      return res.status(404).json({ success: false, error: 'Staff member not found' });
    }

    // Cascade delete associated records
    await SalaryConfig.deleteOne({ staffId: id });
    await Absence.deleteMany({ staffId: id });
    await ExtraWork.deleteMany({ staffId: id });
    await Expenditure.deleteMany({ staffId: id });
    await SalaryPayment.deleteMany({ staffId: id });

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
