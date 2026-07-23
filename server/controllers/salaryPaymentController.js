import SalaryPayment from '../models/SalaryPayment.js';

const mapPayment = (payment) => ({
  ...payment,
  id: payment._id.toString(),
  staffId: payment.staffId.toString(),
  paidOn: payment.paidOn.toISOString().split('T')[0]
});

export const getSalaryPayments = async (req, res, next) => {
  try {
    const { staffId, month, year } = req.query;
    const filter = {};

    if (staffId) filter.staffId = staffId;
    if (month !== undefined) filter.month = Number(month);
    if (year !== undefined) filter.year = Number(year);

    const payments = await SalaryPayment.find(filter).lean();
    res.json(payments.map(mapPayment));
  } catch (err) {
    next(err);
  }
};

export const recordSalaryPayment = async (req, res, next) => {
  try {
    const { staffId, month, year, amount, paidOn, notes } = req.body;

    const payment = await SalaryPayment.findOneAndUpdate(
      { staffId, month: Number(month), year: Number(year) },
      {
        staffId,
        month: Number(month),
        year: Number(year),
        amount: Number(amount),
        paidOn,
        notes: notes || ''
      },
      { new: true, upsert: true, runValidators: true }
    ).lean();

    res.status(201).json(mapPayment(payment));
  } catch (err) {
    next(err);
  }
};

export const deleteSalaryPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await SalaryPayment.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Salary payment record not found' });
    }

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};
