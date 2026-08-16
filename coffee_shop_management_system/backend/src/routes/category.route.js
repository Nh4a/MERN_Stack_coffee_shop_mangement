const express = require("express");
const app = express();
const router = app.router;
const {
  create,
  get_all,
  _delete,
  update_by_id,
} = require("../controllers/category.controller");
const verify_token = require("../middleware/verify_token");
const authorize_role = require("../middleware/authorize_role");
router.get(
  "/",
  verify_token,
  authorize_role("Admin", "Cashier", "Stock controller"),
  get_all,
);

router.post("/", verify_token, authorize_role("Admin"), create);

router.put("/:id", verify_token, authorize_role("Admin"), update_by_id);

router.delete("/:id", verify_token, authorize_role("Admin"), _delete);
module.exports = router;
