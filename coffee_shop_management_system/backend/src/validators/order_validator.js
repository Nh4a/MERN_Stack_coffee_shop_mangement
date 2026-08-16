const { isValidObjectId } = require("mongoose");
const validator_order_payload = (data) => {
  if (!data) return "Order data is required";

  if (!Array.isArray(data.order_items)) return "'order_items' must be an array";

  for (const item of data.order_items) {
    if (!isValidObjectId(item.product_id))
      return `${item.product_id} is not a valid ObjectId`;
  }

  return null;
};

module.exports = validator_order_payload;
