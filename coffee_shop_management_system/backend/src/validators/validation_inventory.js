const { isValidObjectId } = require("mongoose");

const validate_create = (payload) => {
  if (!payload) {
    throw { status: 400, message: "request body is empty! " };
  }
  if (!payload.item_name) {
    throw { status: 400, message: "item name require" };
  }
  if (!payload.category) {
    throw { status: 400, message: "item category require" };
  }
  if (!payload.unit) {
    throw { status: 400, message: "item unit require" };
  }
};

const consume_validate = (payload) => {
  if (!payload.inventory_id || !isValidObjectId(payload.inventory_id)) {
    throw { status: 400, message: "invalid inventory id" };
  }
  if (!payload.quantity || payload.quantity <= 0) {
    throw { status: 400, message: "qty must be number and greater than 0" };
  }
};

module.exports = { validate_create, consume_validate };
