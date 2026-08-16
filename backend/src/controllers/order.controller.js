const { isValidObjectId } = require("mongoose");
const Orders = require("../models/order");
const Product = require("../models/Product");
const validator_order_payload = require("../validators/order_validator");
const build_order_items = require("../helpers/build_order_item");
const { create_order } = require("../services/order_service");

const create = async (req, res) => {
  try {
    const data = req.body;
    // req.body.order_items = JSON.parse(req.body.order_items) 
    const error = validator_order_payload(data);
    if (error) {
      return res.status(400).json({
        ok: false,
        message: error,
      });
    }

    const dbResponse = await create_order(data, req);

    return res.status(201).json({
      ok: true,
      message: "Order created successfully",
      data: dbResponse,
    });
  } catch (er) {
    if (er.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        message: er.message,
        data : req.body
      });
    }

    let s = er.status || 500;

    return res.status(s).json({
      ok: false,
      message: er.message,
    });
  }
};

const get_all = async (req, res) => {
  try {
    const db_response = await Orders.find().lean();
    res.status(200).json({
      ok: true,
      message: `Get ${db_response.length} order`,
      data: db_response,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      message: "server error " + err.message,
    });
  }
};

const update_status_by_id = async (req, res) => {
  try {
    if (!req.params.id || !isValidObjectId(req.params.id)) {
      throw { status: 400, message: "Invalid id" };
    }
    if (!req.body.status) {
      throw { status: 400, message: "Invalid status" };
    }
    const order = await Orders.findOne({_id : req.params.id});

    if (!order) {
      throw { status: 404, message: "order not found" };
    }

    order.status = req.body.status;
    order.save();

    return res.status(200).json({
      ok: true,
      message: "update success",
      data: order,
    });
  } catch (er) {
    if (er.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        message: er.message,
      });
    }

    let s = er.status || 500;

    return res.status(s).json({
      ok: false,
      message: er.message,
    });
  }
};
const get_order_by_sell_by_id = async (req, res) => {};

module.exports = {
  create,
  get_all,
  update_status_by_id,
};
