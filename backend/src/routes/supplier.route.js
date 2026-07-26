const express = require("express");
const router = express.Router();

const verify_token = require("../middleware/verify_token");
const authorize_role = require("../middleware/authorize_role");

const {
  create_supplier,
  get_all_suppliers,
  get_supplier_by_id,
  update_supplier,
  delete_supplier,
  toggle_supplier_status,
} = require("../controllers/supplier.controller");

router.post(
  "/",
  verify_token,
  authorize_role("Admin", "Stock controller"),
  create_supplier,
);

router.get(
  "/",
  verify_token,
  authorize_role("Admin", "Stock controller"),
  get_all_suppliers,
);

router.get(
  "/:id",
  verify_token,
  authorize_role("Admin", "Stock controller"),
  get_supplier_by_id,
);

router.put(
  "/:id",
  verify_token,
  authorize_role("Admin", "Stock controller"),
  update_supplier,
);

router.delete("/:id", verify_token, authorize_role("Admin"), delete_supplier);

router.patch(
  "/:id/status",
  verify_token,
  authorize_role("Admin"),
  toggle_supplier_status,
);

module.exports = router;
