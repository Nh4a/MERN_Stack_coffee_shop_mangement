const mongoose = require("mongoose");

const category_schema = mongoose.Schema(
  {
    category_name: {
      type: String,
      required: [true, "category's name can't be null"],
    },

    createdBy: {
      user_id: {
        required: [true, "missing user id field"],
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      user_name: {
        required: [true, "missing user_name field"],
        type: String,
      },
    },
  },
  { timestamps: true, versionKey: false },
);

// index
category_schema.index({ category_name: 1 });

const Category = mongoose.model("Category", category_schema, "categories");
module.exports = Category;
