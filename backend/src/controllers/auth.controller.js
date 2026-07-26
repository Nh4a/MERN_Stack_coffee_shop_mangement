const Users = require("../models/users");
const bcrypt = require("bcrypt");
const generate_token = require("../helpers/generate_token");

const login = async (req, res) => {
  try {
    if (!req.body) {
      throw { status: 400, message: "please provide body" };
    }
    if (!req.body.user_name || !req.body.user_password) {
      throw { status: 400, message: "please provide user name and password" };
    }
    // const {user_name} = req.
    const check_user_name = await Users.findOne({
      user_name: req.body.user_name,
    }).lean();

    if (!check_user_name) {
      return res.status(404).json({
        ok: false,
        message: "user not found",
      });
    }

    const is_match_pw = await bcrypt.compareSync(
      req.body.user_password,
      check_user_name.user_password,
    );

    if (!is_match_pw) {
      throw { status: 401, message: "Invalid username or passwordinv" };
    }

    const token = generate_token(check_user_name);

    return res.status(200).json({ ok: true, message: "login success", token });
  } catch (e) {
    let status = null;
    if (e.name === "ValidationError") {
      status = 400;
    }
    // status e.status || 500;
    res.status(status || e.status || 500).json({
      ok: false,
      message: e.message,
      status,
      name: e.name,
    });
  }
};

module.exports = { login };
