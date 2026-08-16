const { isValidObjectId } = require("mongoose");
const Categories = require("../models/category");

const create = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({
        ok: false,
        message: "name can't be null",
      });
    }

    const db_respon = await Categories.create({
      category_name: name,
      createdBy: { user_id: req.user._id, user_name: req.user.user_name },
    });

    if (!db_respon) {
      return res.status(404).json({
        ok: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      ok: true,
      message: "Create one product success",
      category: db_respon,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      message: "server error" + err.message,
    });
  }
};

const get_all = async (req, res) => {
  try {
    const db_respon = await Categories.find();
    res.status(200).json({
      ok: true,
      list: db_respon,
    });
  } catch (err) {
    res.status(500).json({
      ok: false,
      message: "server error" + err.message,
    });
  }
};

const get_by_id = async (req, res) => {
  const id = req.params.id;

  try {
    if (!id || !isValidObjectId(id)) {
      return res
        .status(400)
        .json({ ok: false, message: "please send object id" });
    }

    const db_respon = await Categories.findById(id);

    if (!db_respon) {
      return res.status(400).json({
        ok: false,
        message: "category not found!",
      });
    }
    res.status(200).json({
      OK: true,
      message: "product found",
      data: db_respon,
    });
  } catch (er) {}
};

const update_by_id = async (req, res) => {
  const id = req.params.id;
  const name = req.body.name;
  if (!id || !isValidObjectId(id)) {
    return res
      .status(400)
      .json({ ok: false, message: "please send object id" });
  }

  if (!name) {
    return res.status(400).json({ ok: false, message: "please send new name" });
  }

  try {
    const db_respon = await Categories.findById(id);

    if (!db_respon) {
      return res.status(400).json({
        ok: false,
        message: "category not found!",
      });
    }
    db_respon.category_name = name;
    db_respon.save();
    res.status(200).json({
      ok: true,
      message: "product update success",
      data: db_respon,
    });
  } catch (er) {
    res.status(500).json({
      ok: false,
      message: "server error" + err.message,
    });
  }
};

const _delete = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw { status: 400, message: "please provide id " };
    }

    if (!isValidObjectId(id)) {
      throw { status: 400, message: "invalid objectId" };
    }
    const deleted_category = await Categories.findByIdAndDelete(id);

    if (!deleted_category) {
      throw { status: 404, message: "Category not found" };
    }

    res
      .status(200)
      .json({ ok: true, message: "Delete one success", deleted_category });
  } catch (e) {
    let status = null;
    if (e.name === "ValidationError") {
      status = 400;
    }
    // status e.status || 500;
    res.status(status || e.status || 500).json({
      ok: false,
      message: e.message,
      name: e.name,
    });
  }
};

module.exports = {
  create,
  get_all,
  _delete,
  update_by_id,
};
