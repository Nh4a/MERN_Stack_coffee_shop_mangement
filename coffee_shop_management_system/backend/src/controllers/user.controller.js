const Users = require("../models/users");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const create = async (req, res) => {
  try {
    if (!req.body || !req.body.user_name || !req.body.user_password) {
      return res
        .status(400)
        .json({ ok: false, message: "Username and password are required" });
    }

    const user_name_exist = await Users.findOne({
      user_name: req.body.user_name,
    });
    if (user_name_exist) {
      return res
        .status(400)
        .json({ ok: false, message: "Username already exists" });
    }

    const user_build = {
      createdBy: {
        user_full_name: req.user.user_full_name,
        user_id: req.user._id,
      },
      user_full_name: req.body.user_full_name,
      user_name: req.body.user_name,
      role: req.body.role,
      user_password: await bcrypt.hash(req.body.user_password, 10),
      is_active: req.body.is_active ?? true,
    };

    const user_created = await Users.create(user_build);

    const user_data = user_created.toObject();
    delete user_data.user_password;

    res.status(200).json({
      ok: true,
      message: "Create one success",
      data: user_data,
    });
  } catch (e) {
    const status = e.name === "ValidationError" ? 400 : e.status || 500;
    res.status(status).json({
      ok: false,
      message: e.message,
      status,
      name: e.name,
    });
  }
};

const get_profile = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res
        .status(401)
        .json({ ok: false, message: "Unauthorized request" });
    }

    const user_profile = await Users.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      {
        $project: {
          user_full_name: 1,
          user_name: 1,
          role: 1,
        },
      },
    ]);

    if (!user_profile || user_profile.length === 0) {
      return res
        .status(404)
        .json({ ok: false, message: "User profile not found" });
    }

    return res.status(200).json({
      ok: true,
      message: "Get profile success",
      profile: user_profile[0],
    });
  } catch (e) {
    const status = e.name === "ValidationError" ? 400 : e.status || 500;
    res.status(status).json({
      ok: false,
      message: e.message,
      status,
      name: e.name,
    });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res
        .status(400)
        .json({ ok: false, message: "Please provide a valid ID token" });
    }

    if (
      !req.body.user_full_name ||
      !req.body.user_name ||
      !req.body.role ||
      req.body.is_active === undefined
    ) {
      return res
        .status(400)
        .json({ ok: false, message: "Missing payload properties" });
    }

    const user = await Users.findById(id);
    if (!user) {
      return res.status(404).json({ ok: false, message: "User not found" });
    }

    let password = user.user_password;
    if (req.body.user_password) {
      password = await bcrypt.hash(req.body.user_password, 10);
    }

    user.user_password = password;
    user.user_full_name = req.body.user_full_name;
    user.user_name = req.body.user_name;
    user.role = req.body.role;
    user.is_active = req.body.is_active;

    await user.save();

    const responseData = user.toObject();
    delete responseData.user_password;

    res.status(200).json({
      ok: true,
      message: "Update success",
      data: responseData,
    });
  } catch (e) {
    const status = e.name === "ValidationError" ? 400 : e.status || 500;
    res.status(status).json({
      ok: false,
      message: e.message,
      status,
      name: e.name,
    });
  }
};

const get_all = async (req, res) => {
  try {
    const users = await Users.find().select("-user_password").lean();

    if (!users || users.length === 0) {
      return res.status(404).json({ ok: false, message: "Users not found" });
    }

    const active_user = users.filter((item) => item.is_active === true);

    return res.status(200).json({
      ok: true,
      message: "Get user success",
      data: users,
      total: users.length,
      active_user: active_user,
    });
  } catch (e) {
    const status = e.name === "ValidationError" ? 400 : e.status || 500;
    res.status(status).json({
      ok: false,
      message: e.message,
      status,
      name: e.name,
    });
  }
};

const _delete = async (req, res) => {
  try {
    if (!req.params.id) {
      return res.status(400).json({ ok: false, message: "Missing user ID" });
    }
    const isUserExist = await Users.exists({ _id: req.params.id });
    if (!isUserExist) {
      return res.status(404).json({ ok: false, message: "User not found" });
    }
    const deletedUser = await Users.findByIdAndDelete(req.params.id);
    res
      .status(200)
      .json({
        ok: true,
        message: "User deleted successfully",
        data: deletedUser,
      });
  } catch (e) {
    res.status(500).json({ ok: false, message: e.message });
  }
};

module.exports = { create, get_all, get_profile, update, _delete };
