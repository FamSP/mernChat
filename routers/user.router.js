const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const { protectedRoute } = require("../middlewares/auth.middleware");

router.post("/signup", userController.signUp);
router.post("/login", userController.login);
router.post("/logout", userController.logout);
router.post("/profile", protectedRoute, userController.UpdateProfile);
router.get("check-auth", protectedRoute, userController.CheckAuth);
module.exports = router;
