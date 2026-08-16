const mongoose = require("mongoose");

const order_schema = mongoose.Schema(
  {
    payment_method: {
      type: String,
      enum: ["Cash", "KHQR"],
      required: [true, "payment method require"],
      default: "Cash",
    },
    sell_by: {
      user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: [true, "need user infomation"],
        index: true,
      },
      user_name: {
        type: String,
        required: true,
      },
    },
    order_items: [
      {
        product_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        product_name: {
          type: String,
          required: [true, "Require product name"],
        },
        qty: {
          type: Number,
          required: true,
          min: 1,
        },
        line_total: {
          min: 0,
          type: Number,
          required: true,
        },
        unit_price: {
          type: Number,
          default: 0,
          min: 0,
        },
        size: {
          type: String,
          default: null,
        },
      },
    ],

    sub_total: {
      type: Number,
      required: true,
      min: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["Preparing", "Completed", "Cancelled"],
      default: "Preparing",
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);
// fields index
order_schema.index({ createdAt: -1 });
order_schema.index({ "order_items.product_id": 1 });

const Order = mongoose.model("Order", order_schema, "orders");
module.exports = Order;
