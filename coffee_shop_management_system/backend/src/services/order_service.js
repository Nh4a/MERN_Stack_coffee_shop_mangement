const Orders = require("../models/order");
const build_order_items = require("../helpers/build_order_item");

const create_order = async (req_payload, req) => {
  const orderItems = await build_order_items(req_payload);
  const subTotal = orderItems.reduce((sum, item) => sum + item.line_total, 0);

  const tax = Number(req_payload.tax || 0);
  const discount = Number(req_payload.discount || 0);

  // create order data before save to db
  const orderData = {
    sell_by: {
      user_id: req.user._id,
      user_name: req.user.user_name,
    },
    order_items: orderItems,
    sub_total: subTotal,
    tax,
    discount,
  };
  console.log("order data ", orderData);
  return await Orders.create(orderData);
};

module.exports = { create_order };
