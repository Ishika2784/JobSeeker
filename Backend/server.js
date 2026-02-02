const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const app = express();
const server = http.createServer(app);

/* ================= SOCKET.IO SETUP ================= */
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

const Chat = require("./models/Chat");
const Message = require("./models/Message");
const User = require("./models/User");

/* ✅ ONLINE USERS AND TYPING MANAGEMENT */
const onlineUsers = new Map(); // userId -> { socketId, userInfo, rooms: Set() }
const typingUsers = new Map(); // roomId -> Set of userIds

/* ✅ SOCKET AUTHENTICATION MIDDLEWARE */
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return next(new Error('Authentication token required'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fix: Use 'userId' instead of 'id' to match the token generation
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return next(new Error('User not found'));
    }

    socket.userId = user._id.toString();
    socket.userInfo = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile: user.profile,
    };
    
    next();
  } catch (error) {
    console.error('Socket authentication error:', error.message);
    next(new Error('Authentication failed'));
  }
});

/* ✅ SOCKET CONNECTION HANDLER */
io.on("connection", async (socket) => {
  const userId = socket.userId;
  const userInfo = socket.userInfo;
  
  console.log(`🟢 User connected: ${userInfo.name} (${userId})`);

  // Add user to online users
  onlineUsers.set(userId, {
    socketId: socket.id,
    userInfo,
    rooms: new Set(),
  });

  // Broadcast user online status to all their conversations
  try {
    // Get user's chat conversations
    const userChats = await Chat.find({ participants: userId });

    // Handle Chat conversations
    for (const chat of userChats) {
      socket.join(`chat_${chat._id.toString()}`);
      socket.join(`user_${userId}`);
      onlineUsers.get(userId).rooms.add(`chat_${chat._id.toString()}`);

      socket.to(`chat_${chat._id.toString()}`).emit('userOnline', {
        userId,
        userInfo,
        chatId: chat._id,
      });
    }
  } catch (error) {
    console.error('Error updating online status:', error);
  }

  /* ✅ JOIN CONVERSATION ROOM */
  socket.on('joinConversation', async (conversationId) => {
    try {
      // Verify user has access to this conversation
      const chat = await Chat.findOne({
        _id: conversationId,
        participants: userId,
      });

      if (!chat) {
        socket.emit('error', { message: 'Access denied to conversation' });
        return;
      }

      const roomId = `chat_${conversationId}`;
      socket.join(roomId);
      onlineUsers.get(userId).rooms.add(roomId);

      socket.emit('joinedConversation', { conversationId });
      
      // Notify other participants
      socket.to(roomId).emit('userJoinedConversation', {
        userId,
        userInfo,
        conversationId,
      });

    } catch (error) {
      console.error('Join conversation error:', error);
      socket.emit('error', { message: 'Failed to join conversation' });
    }
  });

  /* ✅ LEAVE CONVERSATION ROOM */
  socket.on('leaveConversation', (conversationId) => {
    socket.leave(conversationId);
    onlineUsers.get(userId)?.rooms.delete(conversationId);
    
    // Stop typing if user was typing
    if (typingUsers.has(conversationId)) {
      typingUsers.get(conversationId).delete(userId);
      if (typingUsers.get(conversationId).size === 0) {
        typingUsers.delete(conversationId);
      }
      socket.to(conversationId).emit('userStoppedTyping', { userId, conversationId });
    }

    socket.to(conversationId).emit('userLeftConversation', {
      userId,
      conversationId,
    });
  });

  /* ✅ SEND MESSAGE */
  socket.on('sendMessage', async (data) => {
    try {
      const { conversationId, text, replyTo } = data;

      // Verify access and create message
      const chat = await Chat.findOne({
        _id: conversationId,
        participants: userId,
      });

      if (!chat) {
        socket.emit('error', { message: 'Access denied to conversation' });
        return;
      }

      if (!text || text.trim().length === 0) {
        socket.emit('error', { message: 'Message text is required' });
        return;
      }

      // Create message in database
      const message = await Message.create({
        chatId: conversationId,
        sender: userId,
        text: text.trim(),
        replyTo: replyTo || null,
        readBy: [{
          user: userId,
          readAt: new Date(),
        }],
        deliveredTo: [{
          user: userId,
          deliveredAt: new Date(),
        }],
      });

      // Update chat
      const userRole = userInfo.role;
      const otherParticipantRole = userRole === 'employer' ? 'jobseeker' : 'employer';
      
      await Chat.findByIdAndUpdate(conversationId, {
        'lastMessage.text': text.trim(),
        'lastMessage.sender': userId,
        'lastMessage.timestamp': new Date(),
        updatedAt: new Date(),
        [`unreadCount.${otherParticipantRole}`]: chat.unreadCount[otherParticipantRole] + 1,
      });

      // Populate message
      const populatedMessage = await Message.findById(message._id)
        .populate('sender', 'name profile.profileImage profile.avatar')
        .populate('replyTo', 'text sender');

      const roomId = `chat_${conversationId}`;
      // Emit to all participants in the conversation
      io.to(roomId).emit('newMessage', {
        message: populatedMessage,
        conversationId,
      });

      // Stop typing indicator for sender
      if (typingUsers.has(roomId)) {
        typingUsers.get(roomId).delete(userId);
        socket.to(roomId).emit('userStoppedTyping', { userId, conversationId });
      }

      // Send delivery confirmation to sender
      socket.emit('messageDelivered', {
        messageId: message._id,
        conversationId,
      });

    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  /* ✅ TYPING INDICATORS */
  socket.on('startTyping', (data) => {
    const { conversationId } = data;
    
    if (!typingUsers.has(conversationId)) {
      typingUsers.set(conversationId, new Set());
    }
    
    typingUsers.get(conversationId).add(userId);
    
    socket.to(conversationId).emit('userStartedTyping', {
      userId,
      userInfo,
      conversationId,
    });
  });

  socket.on('stopTyping', (data) => {
    const { conversationId } = data;
    
    if (typingUsers.has(conversationId)) {
      typingUsers.get(conversationId).delete(userId);
      if (typingUsers.get(conversationId).size === 0) {
        typingUsers.delete(conversationId);
      }
    }
    
    socket.to(conversationId).emit('userStoppedTyping', {
      userId,
      conversationId,
    });
  });

  /* ✅ MARK MESSAGES AS READ */
  socket.on('markAsRead', async (data) => {
    try {
      const { conversationId } = data;

      // Verify access
      const chat = await Chat.findOne({
        _id: conversationId,
        participants: userId,
      });

      if (!chat) {
        socket.emit('error', { message: 'Access denied to conversation' });
        return;
      }

      // Mark messages as read
      await Message.updateMany(
        {
          chatId: conversationId,
          sender: { $ne: userId },
          'readBy.user': { $ne: userId },
        },
        {
          $push: {
            readBy: {
              user: userId,
              readAt: new Date(),
            }
          }
        }
      );

      // Reset unread count
      const userRole = userInfo.role;
      await Chat.findByIdAndUpdate(conversationId, {
        [`unreadCount.${userRole}`]: 0,
      });

      const roomId = `chat_${conversationId}`;
      // Notify other participants
      socket.to(roomId).emit('messagesRead', {
        userId,
        conversationId,
        readAt: new Date(),
      });

      socket.emit('messagesMarkedAsRead', { conversationId });

    } catch (error) {
      console.error('Mark as read error:', error);
      socket.emit('error', { message: 'Failed to mark messages as read' });
    }
  });

  /* ✅ DISCONNECT HANDLER */
  socket.on("disconnect", async () => {
    console.log(`🔴 User disconnected: ${userInfo.name} (${userId})`);

    try {
      // Notify other participants in all rooms
      const userRooms = onlineUsers.get(userId)?.rooms || new Set();
      for (const roomId of userRooms) {
        socket.to(roomId).emit('userOffline', {
          userId,
          conversationId: roomId.replace('chat_', '').replace('user_', ''),
          lastSeen: new Date(),
        });

        // Remove from typing users
        if (typingUsers.has(roomId)) {
          typingUsers.get(roomId).delete(userId);
          if (typingUsers.get(roomId).size === 0) {
            typingUsers.delete(roomId);
          }
        }
      }

      // Remove from online users
      onlineUsers.delete(userId);

    } catch (error) {
      console.error('Disconnect cleanup error:', error);
    }
  });
});

/* ================= EXPRESS SETUP ================= */
app.use(cors());
app.use(express.json());

// Make io available in controllers
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/jobs", require("./routes/jobRoutes"));
app.use("/api/applications", require("./routes/applicationRoutes"));
app.use("/api/chats", require("./routes/chatRoutes"));
app.use("/api/blogs", require("./routes/blogRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/external-jobs", require("./routes/externalJobRoutes"));
app.use("/uploads", express.static("uploads"));
app.use("/api/admin", require("./routes/adminRoutes"));

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    timestamp: new Date().toISOString(),
    onlineUsers: onlineUsers.size,
    activeTyping: typingUsers.size,
  });
});

/* ================= DATABASE & SERVER ================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(console.error);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log(`✅ Server running on port ${PORT}`)
);
