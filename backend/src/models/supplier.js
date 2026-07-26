const mongoose = require("mongoose");

const supplier_schema = new mongoose.Schema(
  {
    company_name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },
    phone_number: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      unique: true,
      lowercase: true,
    },
    createdBy: {
      user_name: {
        type: String,
        required: true,
      },
      user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true,
      },
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },
    products_supplied: {
      type: [String],
      default: null,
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
supplier_schema.index({ company_name: 1 });
supplier_schema.index({ is_active: 1 });
supplier_schema.index({ products_supplied: 1 });


const Supplier =
  mongoose.models.Supplier ||
  mongoose.model("Supplier", supplier_schema, "suppliers");

module.exports = Supplier;
