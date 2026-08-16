const Supplier = require("../models/Supplier");
const { isValidObjectId } = require("mongoose");

// Create Supplier
const create_supplier = async (req, res) => {
  try {
    const { company_name, phone_number, email, address, products_supplied } =
      req.body;

    const existingSupplier = await Supplier.findOne({ email });

    if (existingSupplier) {
      return res.status(409).json({
        ok: false,
        message: "Supplier email already exists.",
      });
    }

    const supplier = await Supplier.create({
      createdBy: {
        user_name: req.user.user_name,
        user_id: req.user._id,
      },
      company_name,
      phone_number,
      email,
      address,
      products_supplied,
    });

    return res.status(201).json({
      ok: true,
      message: "Supplier created successfully.",
      data: supplier,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        errors: Object.values(error.errors).map((err) => ({
          field: err.path,
          message: err.message,
        })),
      });
    }

    // Duplicate Key Error
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: `${Object.keys(error.keyValue)[0]} already exists.`,
      });
    }

    return res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

// Get All Suppliers
const get_all_suppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      ok: true,
      total: suppliers.length,
      data: suppliers,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

// Get Supplier By ID
const get_supplier_by_id = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid supplier ID.",
      });
    }

    const supplier = await Supplier.findById(id);

    if (!supplier) {
      return res.status(404).json({
        ok: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      ok: true,
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

// Update Supplier
const update_supplier = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid supplier ID.",
      });
    }

    const supplier = await Supplier.findById(id);

    if (!supplier) {
      return res.status(404).json({
        ok: false,
        message: "Supplier not found.",
      });
    }

    // Check duplicate email
    if (req.body.email && req.body.email !== supplier.email) {
      const emailExists = await Supplier.findOne({
        email: req.body.email,
      });

      if (emailExists) {
        return res.status(409).json({
          ok: false,
          message: "Supplier email already exists.",
        });
      }
    }

    const updatedSupplier = await Supplier.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      ok: true,
      message: "Supplier updated successfully.",
      data: updatedSupplier,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

// Delete Supplier
const delete_supplier = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid supplier ID.",
      });
    }

    const supplier = await Supplier.findByIdAndDelete(id);

    if (!supplier) {
      return res.status(404).json({
        ok: false,
        message: "Supplier not found.",
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Supplier deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

// Toggle Active Status
const toggle_supplier_status = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        ok: false,
        message: "Invalid supplier ID.",
      });
    }

    const supplier = await Supplier.findById(id);

    if (!supplier) {
      return res.status(404).json({
        ok: false,
        message: "Supplier not found.",
      });
    }

    supplier.is_active = !supplier.is_active;

    await supplier.save();

    return res.status(200).json({
      ok: true,
      message: `Supplier ${
        supplier.is_active ? "activated" : "deactivated"
      } successfully.`,
      data: supplier,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      message: error.message,
    });
  }
};

module.exports = {
  create_supplier,
  get_all_suppliers,
  get_supplier_by_id,
  update_supplier,
  delete_supplier,
  toggle_supplier_status,
};
