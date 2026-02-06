import Expenditure from '../models/Expenditure.js';

export const getExpenditures = async (req, res, next) => {
  try {
    const { staffId } = req.query;
    const filter = staffId ? { staffId } : {};
    const expenditures = await Expenditure.find(filter).lean();
    
    const mapped = expenditures.map(e => ({
      ...e,
      id: e._id.toString(),
      staffId: e.staffId.toString(),
      date: e.date.toISOString().split('T')[0]
    }));
    
    res.json(mapped);
  } catch (err) {
    next(err);
  }
};

export const addExpenditure = async (req, res, next) => {
  try {
    const { staffId, date, description, amount } = req.body;
    
    const newExpenditure = new Expenditure({
      staffId,
      date,
      description,
      amount: Number(amount)
    });
    
    await newExpenditure.save();
    
    res.status(201).json({
      ...newExpenditure.toObject(),
      id: newExpenditure._id.toString(),
      staffId: newExpenditure.staffId.toString(),
      date: newExpenditure.date.toISOString().split('T')[0]
    });
  } catch (err) {
    next(err);
  }
};

export const deleteExpenditure = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Expenditure.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Expenditure record not found' });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
