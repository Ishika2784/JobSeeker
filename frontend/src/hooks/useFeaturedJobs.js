import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

// Query keys
export const featuredJobsKeys = {
  all: ['featuredJobs'],
  list: (limit) => [...featuredJobsKeys.all, 'list', limit],
};

/**
 * Hook to fetch featured jobs for landing page
 * Fetches latest jobs without authentication
 */
export const useFeaturedJobs = (limit = 5) => {
  return useQuery({
    queryKey: featuredJobsKeys.list(limit),
    queryFn: async () => {
      try {
        // Fetch public jobs without authentication
        const response = await fetch(`http://localhost:5000/api/jobs/public?limit=${limit}`);
        if (!response.ok) {
          throw new Error('Failed to fetch featured jobs');
        }
        return response.json();
      } catch (error) {
        console.error('Featured jobs fetch error:', error);
        // Return empty array as fallback
        return [];
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

/**
 * Hook to get job categories with counts
 */
export const useJobCategories = () => {
  return useQuery({
    queryKey: ['jobCategories'],
    queryFn: async () => {
      try {
        const response = await fetch('http://localhost:5000/api/jobs/categories');
        if (!response.ok) {
          throw new Error('Failed to fetch job categories');
        }
        return response.json();
      } catch (error) {
        console.error('Job categories fetch error:', error);
        // Fallback to static categories if API fails
        return [
          { name: 'Marketing', count: 32, slug: 'marketing' },
          { name: 'Software Development', count: 45, slug: 'software-development' },
          { name: 'Data Analyst', count: 28, slug: 'data-analyst' },
          { name: 'UI/UX Designer', count: 19, slug: 'ui-ux-designer' },
          { name: 'HR', count: 15, slug: 'hr' },
        ];
      }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
    retry: 1,
  });
};