const mongoose = require("mongoose");
const Inventory = require("../models/inventory");
const Batches = require("../models/batch");
const get_batch_status = require("../helpers/get_batch_status");

const {
  validate_create,
  consume_validate,
} = require("../validators/validation_inventory");

const create_inventory = async (req, res) => {
  try {
    validate_create(req.body);

    const result = await Inventory.create(req.body);

    return res.status(201).json({
      ok: true,
      message: "Create new inventory success",
      data: result,
    });
  } catch (e) {
    if (e.name === "ValidationError") {
      e.status = 400;
    }

    return res.status(e.status || 500).json({
      ok: false,
      message: e.message,
    });
  }
};

const get_all = async (req, res) => {
  try {
    const inventories = await Inventory.aggregate([
      {
        $lookup: {
          from: "batches",
          localField: "_id",
          foreignField: "inventory_id",
          as: "batches",
        },
      },
    ]);

    const data = inventories.map((inventory) => ({
      ...inventory,

      batches: inventory.batches.map((batch) => ({
        ...batch,

        status: get_batch_status(batch),
      })),
    }));

    return res.status(200).json({
      ok: true,
      message: "Get inventory success",
      data,
    });
  } catch (e) {
    return res.status(500).json({
      ok: false,
      message: e.message,
    });
  }
};

const consume_inventory = async (req, res) => {
  try {
    consume_validate(req.body);

    const { inventory_id, quantity } = req.body;

    // validate id
    if (!mongoose.isValidObjectId(inventory_id)) {
      throw { status: 400, message: "Invalid inventory id" };
    }

    const inventory = await Inventory.findById(inventory_id);

    if (!inventory) {
      throw { status: 404, message: "Inventory not found" };
    }

    // check stock
    if (inventory.total_quantity < quantity) {
      throw { status: 400, message: "Not enough inventory stock" };
    }

    const batches = await Batches.find({
      inventory_id,
      qty: {
        $gt: 0,
      },
    }).sort({
      expireAt: 1,
    });

    if (!batches.length) {
      return res.status(400).json({
        ok: false,
        message: "No available batch",
      });
    }

    let remaining = quantity;

    const consumed = [];

    for (const batch of batches) {
      if (remaining <= 0) break;

      const consumeQty = Math.min(batch.qty, remaining);

      batch.qty -= consumeQty;

      await batch.save();

      consumed.push({
        batch_id: batch._id,
        batch_expire: batch.expireAt,
        consumed_quantity: consumeQty,
      });

      remaining -= consumeQty;
    }

    // update inventory total

    inventory.total_quantity -= quantity;

    await inventory.save();

    return res.status(200).json({
      ok: true,

      message: "Consume inventory success",

      data: {
        inventory: inventory.item_name,

        consumed,

        remaining_stock: inventory.total_quantity,
      },
    });
  } catch (e) {
    if (e.name === "ValidationError") {
      e.status = 400;
    }

    return res.status(e.status || 500).json({
      ok: false,

      message: e.message,
    });
  }
};

module.exports = {
  create_inventory,
  get_all,
  consume_inventory,
};
