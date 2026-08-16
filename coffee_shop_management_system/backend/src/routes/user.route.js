const express = require("express");
const upload = require("../configs/multer");
const router = express.Router();
const {
  create,
  get_all,
  get_profile,
  update,
  _delete,
} = require("../controllers/user.controller");
const verify_token = require("../middleware/verify_token");
const authorize_role = require("../middleware/authorize_role");

router.post("/", verify_token, authorize_role("Admin"), create);
router.get("/profile", verify_token, get_profile);
router.get("/", get_all);
router.put("/:id", verify_token, authorize_role("Admin"), update);
router.post("/:id/delete", verify_token, authorize_role("Admin"), _delete);

module.exports = router;
