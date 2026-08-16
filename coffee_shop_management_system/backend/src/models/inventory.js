const mongoose = require("mongoose");

const inventory_schema = new mongoose.Schema(
  {
    item_name: {
      type: String,
      trim: true,
      required: [true, "Item name is required"],
    },
    category: {
      type: String,
      enum: ["Raw Ingredients", "Dairy & Perishables", "Packaging"],
      required: [true, "Category is required"],
      default: "Raw Ingredients",
    },
    reorder_level: {
      type: Number,
      default: 5,
      min: 0,
    },
    unit: {
      type: String,
      enum: ["liter", "kg", "bottle", "pack", "box", "can"],
      required: [true, "Unit of measurement is required"],
    },

    total_quantity: {
      type: Number,
      default: 0,
      min: 0,
    },

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

//index
inventory_schema.index({ item_name: 1 });
inventory_schema.index({ is_active: 1 });

const Inventory = mongoose.model("Inventory", inventory_schema, "inventories");
module.exports = Inventory;
