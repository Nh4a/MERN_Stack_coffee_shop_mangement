const express = require("express");
const router = express.Router();

const { create } = require("../controllers/batch.controller");
const verify_token = require("../middleware/verify_token");
const authorize_role = require("../middleware/authorize_role");

router.post(
  "/",
  verify_token,
  authorize_role("Admin", "Stock controller"),
  create,
);

module.exports = router;
