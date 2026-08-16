const express = require("express");
const app = express();
const router = app.router;
const {
  create,
  get_all,
  update_status_by_id,
} = require("../controllers/order.controller");

const verify_token = require("../middleware/verify_token");
const authorize_role = require("../middleware/authorize_role");

router.post("/", verify_token, authorize_role("Admin", "Cashier"), create);

// view orders
router.get("/", verify_token, authorize_role("Admin", "Cashier"), get_all);
router.patch(
  "/:id",
  verify_token,
  authorize_role("Admin", "Cashier"),
  update_status_by_id,
);

module.exports = router;
