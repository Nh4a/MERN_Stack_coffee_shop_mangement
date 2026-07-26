const Expense = require("../models/expense");

const createExpense = async (req, res) => {
  try {
    const payload = req.body;
    const exp = await Expense.create(payload);
    return res.status(201).json({ data: exp });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const listExpenses = async (req, res) => {
  try {
    const { limit = 50, page = 1, from, to } = req.query;
    const q = { is_active: true };
    if (from || to) q.expense_date = {};
    if (from) q.expense_date.$gte = new Date(from);
    if (to) q.expense_date.$lte = new Date(to);

    const docs = await Expense.find(q)
      .sort({ expense_date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate("created_by", "user_full_name user_name");

    return res.json({ data: docs });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const getExpense = async (req, res) => {
  try {
    const doc = await Expense.findById(req.params.id).populate(
      "created_by",
      "user_full_name user_name",
    );
    if (!doc) return res.status(404).json({ error: "Expense not found" });
    return res.json({ data: doc });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const updateExpense = async (req, res) => {
  try {
    const doc = await Expense.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!doc) return res.status(404).json({ error: "Expense not found" });
    return res.json({ data: doc });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

const deleteExpense = async (req, res) => {
  try {
    // soft delete
    const doc = await Expense.findByIdAndUpdate(
      req.params.id,
      { is_active: false },
      { new: true },
    );
    if (!doc) return res.status(404).json({ error: "Expense not found" });
    return res.json({ data: doc });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};

module.exports = {
  createExpense,
  listExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
};
