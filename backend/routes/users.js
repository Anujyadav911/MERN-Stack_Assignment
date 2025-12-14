const express = require("express");
const router = express.Router();
const authenticate = require("../middlewares/auth");
const authorize = require("../middlewares/role");
const upload = require("../middlewares/upload");
const userCtrl = require("../controllers/userController");

router.get("/", authenticate, authorize(["ADMIN"]), userCtrl.listUsers);
router.get("/:id", authenticate, authorize(["ADMIN", "USER"]), userCtrl.getUser);
router.put("/me", authenticate, upload.single("profileImage"), userCtrl.updateProfile);
router.delete("/:id", authenticate, authorize(["ADMIN"]), userCtrl.deleteUser);

module.exports = router;
