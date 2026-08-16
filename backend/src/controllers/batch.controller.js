const Batches = require("../models/batch");
const { validate_create_batch } = require("../validators/batch.validator");
const Inventory = require("../models/inventory");
const Suppliers = require("../models/supplier");
const mongoose = require("mongoose");

const create = async (req, res) => {
  try {
    validate_create_batch(req.body);

    const inven = await Inventory.findOne({
      _id: req.body.inventory_id,
    });

    if (!inven) {
      throw { status: 404, message: " inventory not found " };
    }

    const supp = await Suppliers.findOne({ _id: req.body.supplier_id });

    if (!supp) {
      throw { status: 404, message: " Supplier not found " };
    }

    const created_batch = await Batches.create({
      ...req.body,
      inventory_id: inven._id,
      supplier: {
        supplier_id: supp._id,
        company_name: supp.company_name,
      },
    });
    inven.total_quantity += req.body.qty;
    inven.save();
    res.status(200).json({
      ok: true,
      message: "batch created",
      data: created_batch,

    });
  } catch (e) {
    console.log("message -> " + e.message);
    if (e.name == "ValidationError") {
      e.status = 400;
    }
    const status = e.status || 500;
    return res.status(status).json({ ok: false, message: e.message, d :e.p });
  }
};

const get_all = async (req, res) => {
  try {
    const bacthes = await Batches.find().lean();

    res.status(200).message({
      ok: true,
      message: "get batches success",
      total: bacthes.length,
      list: bacthes,
    });
  } catch (e) {
    return res.status(500).json({ ok: false, message: e.message });
  }
};

module.exports = { create, get_all };
