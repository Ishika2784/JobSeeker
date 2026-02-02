const express = require("express");
const router = express.Router();
const {
  getMyChats,
  getChatById,
  getMessages,
  sendMessage,
  getChatByApplicationId,
} = require("../controllers/chatController");
const authMiddleware = require("../middleware/authMiddleware");

// All chat routes require authentication
router.use(authMiddleware);

// GET /api/chats/my-chats - Get all chats for logged-in user
router.get("/my-chats", getMyChats);

// GET /api/chats/:chatId - Get specific chat details
router.get("/:chatId", getChatById);

// GET /api/chats/application/:applicationId - Get chat by application ID
router.get("/application/:applicationId", getChatByApplicationId);

// GET /api/messages/:chatId - Get message history for a chat
router.get("/:chatId/messages", getMessages);

// POST /api/messages/send - Send a new message
router.post("/:chatId/send", sendMessage);

module.exports = router;