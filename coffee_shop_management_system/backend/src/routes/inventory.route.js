const express = require("express");
const router = express.Router();

const verify_token = require("../middleware/verify_token");
const authorize_role = require("../middleware/authorize_role");

const {
  create_inventory,
  get_all,
  consume_inventory,
} = require("../controllers/inventory.controller");
router.post(
  "/",
  verify_token,
  authorize_role("Admin", "Stock controller"),
  create_inventory,
);

router.get(
  "/",
  verify_token,
  authorize_role("Admin", "Stock controller"),
  get_all,
);

router.post(
  "/consume",
  verify_token,
  authorize_role("Admin", "Stock controller"),
  consume_inventory,
);

module.exports = router;
