const express = require("express");
const router = express.Router();
const upload = require("../configs/multer");

const {
  get_all,
  create,
  get_product_by_id,
  delete_product,
  update,
} = require("../controllers/product.controller");
const verify_token = require("../middleware/verify_token");
const authorize_role = require("../middleware/authorize_role");

router.get("/", get_all);
router.post("/", verify_token, authorize_role('Admin'), upload.single("image"), create);
router.put("/:id",verify_token, authorize_role('Admin'), upload.single("image"), update);
router.get("/:id", get_product_by_id);
router.delete("/:id", delete_product);

module.exports = router;
