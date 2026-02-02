import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import io from 'socket.io-client';
import api from '../services/api';

// Query keys for chat system
export const chatKeys = {
  all: ['chats'],
  list: () => [...chatKeys.all, 'list'],
  chat: (chatId) => [...chatKeys.all, 'chat', chatId],
  messages: (chatId) => [...chatKeys.all, 'messages', chatId],
};

/**
 * Hook to get all chats for the current user
 */
export const useChats = () => {
  return useQuery({
    queryKey: chatKeys.list(),
    queryFn: async () => {
      const response = await api.get('/chats/my-chats');
      return response.data;
    },
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: 60 * 1000, // Refetch every minute
  });
};

/**
 * Hook to get messages for a specific chat
 */
export const useMessages = (chatId) => {
  return useQuery({
    queryKey: chatKeys.messages(chatId),
    queryFn: async () => {
      const response = await api.get(`/chats/${chatId}/messages`);
      return response.data.messages;
    },
    enabled: !!chatId,
    staleTime: 30 * 1000, // 30 seconds
  });
};

/**
 * Hook to send a message
 */
export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ chatId, text }) => {
      const response = await api.post(`/chats/${chatId}/send`, { text });
      return response.data;
    },
    onSuccess: (data, variables) => {
      // Update messages cache
      queryClient.setQueryData(
        chatKeys.messages(variables.chatId),
        (old) => {
          if (!old) return [data.message];
          return [...old, data.message];
        }
      );

      // Invalidate chats list to update last message
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    },
  });
};

/**
 * Socket.IO hook for real-time messaging
 */
export const useSocket = () => {
  const socketRef = useRef(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      return;
    }

    // Initialize socket connection
    socketRef.current = io('http://localhost:5000', {
      auth: { token },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    const socket = socketRef.current;

    // Connection events
    socket.on('connect', () => {
      setIsConnected(true);
    });

    socket.on('disconnect', (reason) => {
      setIsConnected(false);
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error);
    });

    // Message events
    socket.on('newMessage', (data) => {
      const { message, chatId } = data;
      
      // Update messages cache
      queryClient.setQueryData(
        chatKeys.messages(chatId),
        (old) => {
          if (!old) return [message];
          return [...old, message];
        }
      );

      // Invalidate chats list to update last message
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    });

    // Chat updated events
    socket.on('chatUpdated', (data) => {
      queryClient.invalidateQueries({ queryKey: chatKeys.list() });
    });

    // Typing events
    socket.on('userStartedTyping', (data) => {
      // Handle typing indicator if needed
    });

    socket.on('userStoppedTyping', (data) => {
      // Handle typing indicator if needed
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);

  return socketRef.current;
};

/**
 * Socket actions for real-time features
 */
export const useSocketActions = () => {
  const socket = useSocket();

  return {
    joinConversation: (chatId) => {
      socket?.emit('joinConversation', chatId);
    },
    
    startTyping: (chatId) => {
      socket?.emit('startTyping', { conversationId: chatId });
    },
    
    stopTyping: (chatId) => {
      socket?.emit('stopTyping', { conversationId: chatId });
    },
  };
};