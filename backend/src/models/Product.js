const mongoose = require("mongoose");

const product_schema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    createdBy: {
      user_id: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, "User id require"],
        ref: "User",
      },
      user_name: {
        type: String,
        required: [true, "user name require"],
      },
    },

    category: {
      category_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category",
        default: null,
      },
      category_name: {
        type: String,
        default: null,
      },
    },

    image_path: {
      type: String,
      default: null,
    },

    public_id: {
      type: String,
      default: null,
    },
    variants: [
      {
        size: { type: String, required: [true, "name is required"] },
        price: { type: Number, min: 0, required: [true, "price is required"] },
      },
    ],

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, versionKey: false },
);

//index
product_schema.index({ name: 1 });
product_schema.index({ "variants.price": 1 });
product_schema.index({ createdAt: -1 });

const Product = mongoose.model("Product", product_schema, "products");
module.exports = Product;
