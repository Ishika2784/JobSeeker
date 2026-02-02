const Chat = require("../models/Chat");
const Message = require("../models/Message");
const Application = require("../models/Application");

// GET MY CHATS - Get all chats for logged-in user
exports.getMyChats = async (req, res) => {
  try {
    const userId = req.user.id;

    const chats = await Chat.find({
      participants: userId,
      isActive: true,
    })
    .populate("employerId", "name email profile companyProfile")
    .populate("applicantId", "name email profile")
    .populate("lastMessage.sender", "name")
    .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (error) {
    console.error("GET MY CHATS ERROR:", error);
    res.status(500).json({ 
      message: "Failed to fetch chats",
      error: error.message 
    });
  }
};

// GET CHAT BY ID - Get specific chat details
exports.getChatById = async (req, res) => {
  try {
    const chatId = req.params.chatId;
    const userId = req.user.id;

    const chat = await Chat.findById(chatId)
      .populate("employerId", "name email profile.companyName")
      .populate("applicantId", "name email profile.headline profile.profileImage")
      .populate("applicationId");

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // Verify user is participant
    if (!chat.participants.includes(userId)) {
      return res.status(403).json({ message: "Unauthorized to access this chat" });
    }

    res.json(chat);
  } catch (error) {
    console.error("GET CHAT BY ID ERROR:", error);
    res.status(500).json({ 
      message: "Failed to fetch chat",
      error: error.message 
    });
  }
};

// GET MESSAGES - Get message history for a chat
exports.getMessages = async (req, res) => {
  try {
    const chatId = req.params.chatId;
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Verify user has access to this chat
    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    if (!chat.participants.includes(userId)) {
      return res.status(403).json({ message: "Unauthorized to access this chat" });
    }

    const messages = await Message.find({
      chatId: chatId,
      isDeleted: false,
    })
    .populate("senderId", "name profile.profileImage")
    .populate("sender", "name profile.profileImage")
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip);

    // Reverse to get chronological order (oldest first)
    const chronologicalMessages = messages.reverse();

    // Mark messages as read
    await Message.updateMany(
      {
        chatId: chatId,
        senderId: { $ne: userId },
        'readBy.user': { $ne: userId }
      },
      {
        $push: {
          readBy: {
            user: userId,
            readAt: new Date()
          }
        }
      }
    );

    // Update unread count in chat
    const userRole = chat.employerId.toString() === userId ? 'employer' : 'jobseeker';
    if (userRole === 'employer') {
      chat.unreadCount.employer = 0;
    } else {
      chat.unreadCount.jobseeker = 0;
    }
    await chat.save();

    res.json({
      messages: chronologicalMessages,
      pagination: {
        page,
        limit,
        hasMore: messages.length === limit
      }
    });
  } catch (error) {
    console.error("GET MESSAGES ERROR:", error);
    res.status(500).json({ 
      message: "Failed to fetch messages",
      error: error.message 
    });
  }
};

// SEND MESSAGE - Send a new message
exports.sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const chatId = req.params.chatId;
    const userId = req.user.id;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: "Message text is required" });
    }

    // Verify user has access to this chat
    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    if (!chat.participants.includes(userId)) {
      return res.status(403).json({ message: "Unauthorized to send message to this chat" });
    }

    // Create message
    const message = await Message.create({
      chatId: chatId,
      senderId: userId,
      sender: userId,
      text: text.trim(),
      messageType: "text",
    });

    // Update chat's last message and unread counts
    const otherParticipantRole = chat.employerId.toString() === userId ? 'jobseeker' : 'employer';
    
    chat.lastMessage = {
      text: text.trim(),
      sender: userId,
      timestamp: new Date(),
    };
    
    // Increment unread count for the other participant
    if (otherParticipantRole === 'employer') {
      chat.unreadCount.employer += 1;
    } else {
      chat.unreadCount.jobseeker += 1;
    }
    
    chat.updatedAt = new Date();
    await chat.save();

    // Populate message for response
    const populatedMessage = await Message.findById(message._id)
      .populate("senderId", "name profile.profileImage")
      .populate("sender", "name profile.profileImage");

    // Emit socket event (will be handled by socket.io)
    if (req.io) {
      req.io.to(`chat_${chatId}`).emit('newMessage', {
        message: populatedMessage,
        chatId: chatId,
      });

      // Emit to both participants for chat list updates
      req.io.to(`user_${chat.employerId}`).emit('chatUpdated', {
        chatId: chatId,
        lastMessage: chat.lastMessage,
        unreadCount: chat.unreadCount,
      });
      
      req.io.to(`user_${chat.applicantId}`).emit('chatUpdated', {
        chatId: chatId,
        lastMessage: chat.lastMessage,
        unreadCount: chat.unreadCount,
      });
    }

    res.status(201).json({
      message: populatedMessage,
      chatId: chatId,
    });
  } catch (error) {
    console.error("SEND MESSAGE ERROR:", error);
    res.status(500).json({ 
      message: "Failed to send message",
      error: error.message 
    });
  }
};

// GET CHAT BY APPLICATION ID - Helper endpoint
exports.getChatByApplicationId = async (req, res) => {
  try {
    const applicationId = req.params.applicationId;
    const userId = req.user.id;

    const chat = await Chat.findOne({ applicationId })
      .populate("employerId", "name email profile.companyName")
      .populate("applicantId", "name email profile.headline profile.profileImage");

    if (!chat) {
      return res.status(404).json({ message: "Chat not found for this application" });
    }

    // Verify user is participant
    if (!chat.participants.includes(userId)) {
      return res.status(403).json({ message: "Unauthorized to access this chat" });
    }

    res.json(chat);
  } catch (error) {
    console.error("GET CHAT BY APPLICATION ID ERROR:", error);
    res.status(500).json({ 
      message: "Failed to fetch chat",
      error: error.message 
    });
  }
};