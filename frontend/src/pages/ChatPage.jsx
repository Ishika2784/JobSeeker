import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";
import Navbar from "../components/Navbar";
import api from "../services/api";
import io from "socket.io-client";

export default function ChatPage() {
  const { chatId, applicationId } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [socket, setSocket] = useState(null);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Initialize socket connection
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || !user) return;

    const socketInstance = io("http://localhost:5000", {
      auth: { token },
    });

    socketInstance.on("connect", () => {
      console.log("✅ Socket connected");
    });

    socketInstance.on("newMessage", (data) => {
      if (data.chatId === activeChat?._id) {
        setMessages(prev => [...prev, data.message]);
        scrollToBottom();
      }
      // Update chat list
      updateChatInList(data.chatId, data.message);
    });

    socketInstance.on("userStartedTyping", (data) => {
      if (data.conversationId === activeChat?._id && data.userId !== user?._id) {
        setTypingUsers(prev => new Set([...prev, data.userId]));
      }
    });

    socketInstance.on("userStoppedTyping", (data) => {
      if (data.conversationId === activeChat?._id) {
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(data.userId);
          return newSet;
        });
      }
    });

    socketInstance.on("chatUpdated", (data) => {
      updateChatInList(data.chatId, data.lastMessage, data.unreadCount);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [activeChat?._id, user?._id]);

  // Fetch chats on mount
  useEffect(() => {
    fetchChats();
  }, []);

  // Handle URL parameters
  useEffect(() => {
    if (chatId && chats.length > 0) {
      const chat = chats.find(c => c._id === chatId);
      if (chat) {
        setActiveChat(chat);
        fetchMessages(chatId);
      }
    } else if (applicationId && chats.length > 0) {
      const chat = chats.find(c => c.applicationId === applicationId);
      if (chat) {
        setActiveChat(chat);
        fetchMessages(chat._id);
        navigate(`/chat/${chat._id}`, { replace: true });
      }
    }
  }, [chatId, applicationId, chats, navigate]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchChats = async () => {
    try {
      const response = await api.get("/chats/my-chats");
      setChats(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching chats:", error);
      setLoading(false);
    }
  };

  const fetchMessages = async (chatId) => {
    try {
      const response = await api.get(`/chats/${chatId}/messages`);
      setMessages(response.data.messages);
      
      // Join socket room
      if (socket) {
        socket.emit("joinConversation", chatId);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat || sending) return;

    setSending(true);
    try {
      const response = await api.post(`/chats/${activeChat._id}/send`, {
        text: newMessage.trim(),
      });

      // Message will be added via socket event
      setNewMessage("");
      stopTyping();
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const updateChatInList = (chatId, lastMessage, unreadCount) => {
    setChats(prev => prev.map(chat => 
      chat._id === chatId 
        ? { 
            ...chat, 
            lastMessage, 
            unreadCount: unreadCount || chat.unreadCount,
            updatedAt: new Date().toISOString()
          }
        : chat
    ).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const startTyping = () => {
    if (socket && activeChat) {
      socket.emit("startTyping", { conversationId: activeChat._id });
    }
  };

  const stopTyping = () => {
    if (socket && activeChat) {
      socket.emit("stopTyping", { conversationId: activeChat._id });
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);
    
    // Start typing indicator
    startTyping();
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 2000);
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (date) => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return "Today";
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const getOtherParticipant = (chat) => {
    if (user?.role === "employer") {
      return {
        name: chat.applicantName || chat.applicantId?.name,
        profile: chat.applicantId?.profile,
        ...chat.applicantId,
      };
    } else {
      // For jobseekers, get employer/company info
      const companyName = chat.companyName || 
                         chat.employerId?.profile?.companyName || 
                         chat.employerId?.companyProfile?.companyName ||
                         chat.employerId?.name ||
                         "Company";
      
      return {
        name: companyName,
        profile: chat.employerId?.profile || chat.employerId?.companyProfile,
        ...chat.employerId,
      };
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-neutral-400">Loading chats...</p>
          </div>
        </div>
      </>
    );
  }

  if (!user && !localStorage.getItem('token')) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 flex items-center justify-center">
          <div className="text-center">
            <p className="text-neutral-400">Please log in to access chats.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 flex">
        
        {/* Left Sidebar - Chat List */}
        <div className="w-80 bg-neutral-900/50 border-r border-neutral-700/50 backdrop-blur-sm">
          <div className="p-4 border-b border-neutral-700/50">
            <h2 className="text-xl font-bold text-white">Messages</h2>
            <p className="text-neutral-400 text-sm">{chats.length} conversations</p>
          </div>

          <div className="overflow-y-auto h-[calc(100vh-140px)]">
            {chats.length === 0 ? (
              <div className="p-6 text-center">
                <div className="text-4xl mb-4">💬</div>
                <h3 className="text-lg font-semibold text-neutral-300 mb-2">No conversations yet</h3>
                <p className="text-neutral-500 text-sm">
                  Conversations will appear here when employers shortlist your applications.
                </p>
              </div>
            ) : (
              chats.map((chat) => {
                const otherParticipant = getOtherParticipant(chat);
                const isActive = activeChat?._id === chat._id;
                const unreadCount = user?.role === "employer" 
                  ? chat.unreadCount?.employer || 0
                  : chat.unreadCount?.jobseeker || 0;

                return (
                  <div
                    key={chat._id}
                    onClick={() => {
                      setActiveChat(chat);
                      fetchMessages(chat._id);
                      navigate(`/chat/${chat._id}`);
                    }}
                    className={`p-4 border-b border-neutral-800/50 cursor-pointer transition-colors ${
                      isActive 
                        ? "bg-blue-600/20 border-blue-500/30" 
                        : "hover:bg-neutral-800/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={otherParticipant.profile?.profileImage || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"}
                        alt="Profile"
                        className="w-12 h-12 rounded-full object-cover border-2 border-neutral-600"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-white truncate">
                            {getOtherParticipant(chat).name || "Unknown"}
                          </h3>
                          {unreadCount > 0 && (
                            <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                        
                        <p className="text-neutral-400 text-sm mb-1">{chat.jobTitle}</p>
                        
                        {chat.lastMessage?.text && (
                          <p className="text-neutral-500 text-sm truncate">
                            {chat.lastMessage.text}
                          </p>
                        )}
                        
                        {chat.lastMessage?.timestamp && (
                          <p className="text-neutral-600 text-xs mt-1">
                            {formatTime(chat.lastMessage.timestamp)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel - Chat Messages */}
        <div className="flex-1 flex flex-col">
          {activeChat ? (
            <>
              {/* Chat Header */}
              <div className="p-4 bg-neutral-900/50 border-b border-neutral-700/50 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <img
                    src={getOtherParticipant(activeChat).profile?.profileImage || "https://cdn-icons-png.flaticon.com/512/3135/3135715.png"}
                    alt="Profile"
                    className="w-10 h-10 rounded-full object-cover border-2 border-neutral-600"
                  />
                  <div>
                    <h3 className="font-semibold text-white">
                      {getOtherParticipant(activeChat).name || "Unknown"}
                    </h3>
                    <p className="text-neutral-400 text-sm">{activeChat.jobTitle}</p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message, index) => {
                  const isOwn = message.senderId === user?._id || message.sender?._id === user?._id;
                  const showDate = index === 0 || 
                    formatDate(message.createdAt) !== formatDate(messages[index - 1].createdAt);

                  return (
                    <div key={message._id}>
                      {showDate && (
                        <div className="text-center my-4">
                          <span className="bg-neutral-800 text-neutral-400 px-3 py-1 rounded-full text-sm">
                            {formatDate(message.createdAt)}
                          </span>
                        </div>
                      )}
                      
                      <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                          isOwn 
                            ? "bg-blue-600 text-white" 
                            : "bg-neutral-800 text-neutral-100"
                        }`}>
                          <p className="text-sm">{message.text}</p>
                          <p className={`text-xs mt-1 ${
                            isOwn ? "text-blue-200" : "text-neutral-500"
                          }`}>
                            {formatTime(message.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Typing Indicator */}
                {typingUsers.size > 0 && (
                  <div className="flex justify-start">
                    <div className="bg-neutral-800 text-neutral-400 px-4 py-2 rounded-2xl">
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-neutral-500 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-neutral-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-neutral-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 bg-neutral-900/50 border-t border-neutral-700/50 backdrop-blur-sm">
                <form onSubmit={sendMessage} className="flex gap-3">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={handleTyping}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 bg-neutral-800 border border-neutral-700 rounded-xl text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    disabled={!newMessage.trim() || sending}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-neutral-700 disabled:cursor-not-allowed rounded-xl text-white font-medium transition-colors"
                  >
                    {sending ? "..." : "Send"}
                  </button>
                </form>
              </div>
            </>
          ) : (
            /* No Chat Selected */
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-6xl mb-4">💬</div>
                <h3 className="text-xl font-semibold text-neutral-300 mb-2">
                  Select a conversation
                </h3>
                <p className="text-neutral-500">
                  Choose a conversation from the sidebar to start messaging.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}