const { isValidObjectId } = require("mongoose");
const Product = require("../models/Product");
const Categories = require("../models/category");
const cloudinary = require("../configs/cloudinary");
const uploadToCloudinary = require("../services/cloudinary_service");

const get_all = async (req, res) => {
  try {
    const data = await Product.find().lean();
    return res.status(200).json({
      message: `you're get ${data.length} product`,
      data,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "error server!" + error.message,
    });
    console.log("error - > ", error);
  }
};

const get_product_by_id = async (req, res) => {
  try {
    const id = req.params.id;

    if (!id || !isValidObjectId(id)) {
      return res
        .status(400)
        .json({ ok: false, message: "please send object id" });
    }

    const product = await Product.findById(id).exec();

    if (!product) {
      return res.status(404).json({
        ok: false,
        message: "product not found!",
      });
    }

    return res.status(200).json({
      ok: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      message: "error server! " + error.message,
    });
  }
};

const create = async (req, res) => {
  try {
    console.log("api start");
    const data = req.body;

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        ok: false,
        message: "Data is required",
      });
    }

    let category = {
      category_id: null,
      category_name: null,
    };

    if (data.category_id) {
      if (!isValidObjectId(data.category_id)) {
        return res.status(400).json({
          ok: false,
          message: "Invalid category id",
        });
      }

      const categoryDoc = await Categories.findById(data.category_id);

      if (!categoryDoc) {
        return res.status(404).json({
          ok: false,
          message: "Category not found",
        });
      }

      category = {
        category_id: categoryDoc._id,
        category_name: categoryDoc.category_name,
      };
    }

    let image_path = null;
    let public_id = null;

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, "product_image");

      image_path = result.secure_url;
      public_id = result.public_id;
    }

    let variants = [];

    try {
      variants =
        typeof data.variants === "string"
          ? JSON.parse(data.variants)
          : data.variants;
    } catch {
      return res.status(400).json({
        ok: false,
        message: "Invalid variants format",
      });
    }

    const product = await Product.create({
      name: data.name,
      category,
      createdBy: {
        user_id: req.user._id,
        user_name: req.user.user_name,
      },
      variants,
      image_path,
      public_id,
      is_active: data.is_active === "true" || data.is_active === true,
    });

    return res.status(201).json({
      ok: true,
      message: "Create success",
      data: product.toObject(),
    });
  } catch (error) {

    console.table({cloud_name: process.env.CLOUDINARY_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET_KEY,})

    if (error.name === "ValidationError") {
      return res.status(400).json({
        ok: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Server Error: " + error.message,
    });
  }
};

const delete_product = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !isValidObjectId(id)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid objectID",
      });
    }
    const db_respone = await Product.findByIdAndDelete(id);

    if (!db_respone) {
      return res.status(404).json({
        ok: false,
        message: "Product not found!",
      });
    }

    if (db_respone.image_path) {
      await cloudinary.uploader.destroy(db_respone.public_id, {
        invalidate: true,
      });
    }

    res.status(200).json({
      ok: true,
      message: "delete one success",
      data: db_respone,
    });
  } catch (er) {
    res.status(500).json({
      ok: false,
      message: "server error " + er.message,
    });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const data = req.body;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid product id",
      });
    }

    if (data.category_id) {
      if (!isValidObjectId(data.category_id)) {
        return res.status(400).json({
          ok: false,
          message: "Invalid category id",
        });
      }
      const currentProduct = await Product.findById(id);

      if (!currentProduct) {
        return res.status(404).json({
          ok: false,
          message: "Product not found",
        });
      }

      // Update category

      const categoryDoc = await Categories.findById(data.category_id);

      if (!categoryDoc) {
        return res.status(404).json({
          ok: false,
          message: "Category not found",
        });
      }

      data.category = {
        category_id: categoryDoc._id,
        category_name: categoryDoc.category_name,
      };

      delete data.category_id;
    }

    // Parse variants
    if (data.variants) {
      try {
        data.variants =
          typeof data.variants === "string"
            ? JSON.parse(data.variants)
            : data.variants;
      } catch {
        return res.status(400).json({
          ok: false,
          message: "Invalid variants format",
        });
      }
    }

    // Replace image
    if (req.file) {
      if (currentProduct.public_id) {
        await cloudinary.uploader.destroy(currentProduct.public_id, {
          invalidate: true,
        });
      }

      const result = await uploadToCloudinary(req.file.buffer, "product_image");

      data.image_path = result.secure_url;
      data.public_id = result.public_id;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
        $set: data,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    return res.status(200).json({
      ok: true,
      message: "Update successful",
      data: updatedProduct,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: "Server Error: " + error.message,
    });
  }
};

module.exports = {
  get_all,
  create,
  get_product_by_id,
  delete_product,
  update,
};
