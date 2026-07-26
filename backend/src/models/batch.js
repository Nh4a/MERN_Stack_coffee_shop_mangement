const mongoose = require("mongoose");

const batch_schema = new mongoose.Schema(
  {
    inventory_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inventory",
      required: [true, "Batch must belong to an inventory item"],
    },
    supplier: {
      supplier_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Supplier",
        required: [true, "Supplier ID is required"],
      },
      company_name: {
        type: String,
        required: [true, "Supplier company name is required"],
      },
    },
    qty: {
      type: Number,
      required: [true, "Batch quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
    costPerUnit: {
      type: Number,
      required: [true, "Cost per unit is required"],
      min: [0, "Cost cannot be negative"],
    },
    expireAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

//index
batch_schema.index({ inventory_id: 1 });
batch_schema.index({ expireAt: 1 });

const Batches = mongoose.model("Batch", batch_schema, "batches");
module.exports = Batches;
