import ExtraWork from '../models/ExtraWork.js';

export const getExtraWorks = async (req, res, next) => {
  try {
    const { staffId } = req.query;
    const filter = staffId ? { staffId } : {};
    const works = await ExtraWork.find(filter).lean();
    
    const mapped = works.map(w => ({
      ...w,
      id: w._id.toString(),
      staffId: w.staffId.toString(),
      date: w.date.toISOString().split('T')[0]
    }));
    
    res.json(mapped);
  } catch (err) {
    next(err);
  }
};

export const addExtraWork = async (req, res, next) => {
  try {
    const { staffId, date, type, amount, comments } = req.body;
    
    const newWork = new ExtraWork({
      staffId,
      date,
      type,
      amount: Number(amount),
      comments
    });
    
    await newWork.save();
    
    res.status(201).json({
      ...newWork.toObject(),
      id: newWork._id.toString(),
      staffId: newWork.staffId.toString(),
      date: newWork.date.toISOString().split('T')[0]
    });
  } catch (err) {
    next(err);
  }
};

export const deleteExtraWork = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await ExtraWork.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Extra work record not found' });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
