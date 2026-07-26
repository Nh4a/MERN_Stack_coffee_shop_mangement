const mongoose = require("mongoose");

const user_schema = new mongoose.Schema(
  {
    user_full_name: {
      type: String,
      required: [true, "user full name is required"],
    },

    user_name: {
      type: String,
      unique: true,
      required: [true, "user name is required"],
      match: [
        /^@[a-zA-Z0-9_ ]{3,20}$/,
        "User name can only contain letters, numbers, underscores, and spaces",
      ],
    },
    profile: {
      type: String,
      default: null,
    },
    createdBy: {
      user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
      user_full_name: {
        type: String,
        default: null,
      },
    },
    //hghjg

    role: {
      type: String,
      enum: ["Admin", "Cashier", "Stock controller"],
    },

    user_password: {
      type: String,
      required: true,
    },

    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, versionKey: false },
);
//index
user_schema.index({ role: 1 });
user_schema.index({ user_full_name: 1 });

const Users = mongoose.model("User", user_schema, "users");
module.exports = Users;
