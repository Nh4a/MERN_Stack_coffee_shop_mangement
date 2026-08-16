const { isValidObjectId } = require("mongoose");

const validate_create_batch = (paylaod) => {
  if (!paylaod) {
    throw { status: 400, message: "please provide data" };
  }
  if (!paylaod.inventory_id || !isValidObjectId(paylaod.inventory_id)) {
    throw { status: 400, message: "invalid inventory_id or null ", p : paylaod };
  }
  if (!paylaod.supplier_id || !isValidObjectId(paylaod.supplier_id)) {
    throw { status: 400, message: "invalid supplier_id or null " };
  }
  if (!paylaod.qty || paylaod.qty <= 0) {
    throw { status: 400, message: "Qty must be greater than 0" };
  }
  if (!paylaod.costPerUnit || paylaod.costPerUnit <= 0) {
    throw { status: 400, message: "costPerUnit must be greater than 0" };
  }
  if (!paylaod.expireAt || paylaod.expireAt <= 0) {
    throw { status: 400, message: "costPerUnit must be greater than 0" };
  }
};

module.exports = { validate_create_batch };
