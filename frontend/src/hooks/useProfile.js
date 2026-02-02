import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

// Query key factory
export const profileKeys = {
  all: ['profile'],
  current: () => [...profileKeys.all, 'current'],
  byId: (id) => [...profileKeys.all, 'byId', id],
};

// Hook to get current user profile
export const useCurrentProfile = () => {
  return useQuery({
    queryKey: profileKeys.current(),
    queryFn: async () => {
      const response = await api.get('/users/profile');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook to get profile by ID
export const useProfile = (id) => {
  return useQuery({
    queryKey: profileKeys.byId(id),
    queryFn: async () => {
      const response = await api.get(`/users/profile/${id}`);
      return response.data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    cacheTime: 10 * 60 * 1000,
  });
};

// Hook to update profile
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileData) => {
      const response = await api.put('/users/profile/update', profileData);
      return response.data;
    },
    onSuccess: (data) => {
      // Update the current profile cache
      queryClient.setQueryData(profileKeys.current(), data.user);
      
      // Update localStorage with new user data
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = { ...currentUser, ...data.user };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      // Invalidate and refetch all profile queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      
      // Also invalidate any other queries that might depend on user data
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    onError: (error) => {
      console.error('Profile update error:', error);
    },
  });
};

// Hook to upload profile image
export const useUploadProfileImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('profileImage', file);
      const response = await api.post('/users/profile/image', formData);
      return response.data;
    },
    onSuccess: (data) => {
      // Update localStorage with new profile image
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      if (currentUser.profile) {
        currentUser.profile.profileImage = data.profileImage;
        currentUser.profile.avatar = data.profileImage; // Backward compatibility
      }
      localStorage.setItem('user', JSON.stringify(currentUser));
      
      // Invalidate profile queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
};

// Hook to upload resume
export const useUploadResume = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('resume', file);
      const response = await api.post('/users/profile/resume', formData);
      return response.data;
    },
    onSuccess: (data) => {
      // Update localStorage with new resume URL
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      if (currentUser.profile) {
        currentUser.profile.resumeUrl = data.resumeUrl;
        currentUser.profile.resume = data.resumeUrl; // Backward compatibility
      }
      localStorage.setItem('user', JSON.stringify(currentUser));
      
      // Invalidate profile queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
    },
  });
};