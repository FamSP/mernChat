const express = require("express");
const router = express.Router();
const messageController = require("../controllers/message.controller");
const { protectedRoute } = require("../middlewares/auth.middleware");

router.get("/users", protectedRoute, messageController.getUserForSidebar);
router.get("/:id", protectedRoute, messageController.getMessage);
router.post("/send/:id", protectedRoute, messageController.sendMessage);

module.exports = router;
