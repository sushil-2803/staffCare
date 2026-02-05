import Absence from '../models/Absence.js';

export const getAbsences = async (req, res, next) => {
  try {
    const { staffId } = req.query;
    const filter = staffId ? { staffId } : {};
    const absences = await Absence.find(filter).lean();
    
    const mapped = absences.map(a => ({
      ...a,
      id: a._id.toString(),
      staffId: a.staffId.toString(),
      startDate: a.startDate.toISOString().split('T')[0],
      endDate: a.endDate.toISOString().split('T')[0]
    }));
    
    res.json(mapped);
  } catch (err) {
    next(err);
  }
};

export const addAbsence = async (req, res, next) => {
  try {
    const { staffId, startDate, endDate, missedDuties, comments } = req.body;
    
    // Check overlap
    const existing = await Absence.find({ staffId });
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const hasOverlap = existing.some(e => {
      const eStart = new Date(e.startDate);
      const eEnd = new Date(e.endDate);
      return (start <= eEnd && end >= eStart);
    });
    
    if (hasOverlap) {
      return res.status(400).json({ error: "Absence dates overlap with existing records." });
    }
    
    const newAbsence = new Absence({
      staffId,
      startDate,
      endDate,
      missedDuties,
      comments
    });
    
    await newAbsence.save();
    
    res.status(201).json({
      ...newAbsence.toObject(),
      id: newAbsence._id.toString(),
      staffId: newAbsence.staffId.toString(),
      startDate: newAbsence.startDate.toISOString().split('T')[0],
      endDate: newAbsence.endDate.toISOString().split('T')[0]
    });
  } catch (err) {
    next(err);
  }
};

export const deleteAbsence = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Absence.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Absence record not found' });
    }
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
