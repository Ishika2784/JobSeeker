import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import api from '../services/api';

// Query keys for external jobs
export const externalJobKeys = {
  all: ['external-jobs'],
  search: (params) => [...externalJobKeys.all, 'search', params],
  job: (id, provider) => [...externalJobKeys.all, 'job', id, provider],
  suggestions: (query) => [...externalJobKeys.all, 'suggestions', query],
  popular: () => [...externalJobKeys.all, 'popular'],
  stats: () => [...externalJobKeys.all, 'stats'],
};

/**
 * Hook to search external jobs
 */
export const useExternalJobSearch = (searchParams, options = {}) => {
  const { query, location, remote = false, page = 1, limit = 10 } = searchParams;
  
  return useQuery({
    queryKey: externalJobKeys.search({ query, location, remote, page, limit }),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (query) params.append('query', query);
      if (location) params.append('location', location);
      if (remote) params.append('remote', 'true');
      params.append('page', page.toString());
      params.append('limit', limit.toString());

      const response = await api.get(`/external-jobs/search?${params}`);
      return response.data;
    },
    enabled: options.enabled !== false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 15 * 60 * 1000, // 15 minutes
    keepPreviousData: true, // Keep previous results while loading new ones
    ...options
  });
};

/**
 * Hook to get external job details
 */
export const useExternalJobDetails = (jobId, provider = 'jsearch', options = {}) => {
  return useQuery({
    queryKey: externalJobKeys.job(jobId, provider),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('provider', provider);
      
      const response = await api.get(`/external-jobs/job/${jobId}?${params}`);
      return response.data;
    },
    enabled: !!jobId && options.enabled !== false,
    staleTime: 30 * 60 * 1000, // 30 minutes
    cacheTime: 60 * 60 * 1000, // 1 hour
    ...options
  });
};

/**
 * Hook to get search suggestions
 */
export const useSearchSuggestions = (query, options = {}) => {
  return useQuery({
    queryKey: externalJobKeys.suggestions(query),
    queryFn: async () => {
      if (!query || query.length < 2) {
        return { data: { suggestions: [] } };
      }
      
      const response = await api.get(`/external-jobs/suggestions?q=${encodeURIComponent(query)}`);
      return response.data;
    },
    enabled: query && query.length >= 2 && options.enabled !== false,
    staleTime: 10 * 60 * 1000, // 10 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
    ...options
  });
};

/**
 * Hook to get popular searches
 */
export const usePopularSearches = (options = {}) => {
  return useQuery({
    queryKey: externalJobKeys.popular(),
    queryFn: async () => {
      const response = await api.get('/external-jobs/popular');
      return response.data;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    cacheTime: 60 * 60 * 1000, // 1 hour
    ...options
  });
};

/**
 * Hook to get cache statistics
 */
export const useCacheStats = (options = {}) => {
  return useQuery({
    queryKey: externalJobKeys.stats(),
    queryFn: async () => {
      const response = await api.get('/external-jobs/cache/stats');
      return response.data;
    },
    enabled: options.enabled !== false,
    staleTime: 60 * 1000, // 1 minute
    cacheTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // Refetch every 30 seconds
    ...options
  });
};

/**
 * Hook to clear cache (admin function)
 */
export const useClearCache = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      const response = await api.delete('/external-jobs/cache');
      return response.data;
    },
    onSuccess: () => {
      // Invalidate all external job queries
      queryClient.invalidateQueries({ queryKey: externalJobKeys.all });
      
      // Show success message
    },
    onError: (error) => {
      console.error('❌ Failed to clear cache:', error);
    }
  });
};

/**
 * Custom hook for external job search with debouncing
 */
export const useDebouncedExternalJobSearch = (searchParams, delay = 500) => {
  const [debouncedParams, setDebouncedParams] = useState(searchParams);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedParams(searchParams);
    }, delay);

    return () => clearTimeout(timer);
  }, [searchParams, delay]);

  return useExternalJobSearch(debouncedParams);
};

/**
 * Hook for infinite scroll external job search
 */
export const useInfiniteExternalJobSearch = (searchParams) => {
  const { query, location, remote, limit = 10 } = searchParams;
  
  return useInfiniteQuery({
    queryKey: [...externalJobKeys.search({ query, location, remote }), 'infinite'],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams();
      if (query) params.append('query', query);
      if (location) params.append('location', location);
      if (remote) params.append('remote', 'true');
      params.append('page', pageParam.toString());
      params.append('limit', limit.toString());

      const response = await api.get(`/external-jobs/search?${params}`);
      return response.data;
    },
    getNextPageParam: (lastPage) => {
      const { pagination } = lastPage.data;
      return pagination.hasMore ? pagination.page + 1 : undefined;
    },
    staleTime: 5 * 60 * 1000,
    cacheTime: 15 * 60 * 1000,
  });
};

/**
 * Utility function to format salary
 */
export const formatExternalJobSalary = (job) => {
  if (!job.salaryMin && !job.salaryMax) {
    return 'Salary not disclosed';
  }

  const currency = job.salaryCurrency || 'USD';
  const period = job.salaryPeriod === 'YEAR' ? '/year' : 
                 job.salaryPeriod === 'MONTH' ? '/month' : 
                 job.salaryPeriod === 'HOUR' ? '/hour' : '';

  if (job.salaryMin && job.salaryMax) {
    return `${currency} ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}${period}`;
  } else if (job.salaryMin) {
    return `${currency} ${job.salaryMin.toLocaleString()}+${period}`;
  } else if (job.salaryMax) {
    return `Up to ${currency} ${job.salaryMax.toLocaleString()}${period}`;
  }

  return 'Salary not disclosed';
};

/**
 * Utility function to format job posting date
 */
export const formatExternalJobDate = (dateString) => {
  if (!dateString) return 'Date not available';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) return '1 day ago';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.ceil(diffDays / 30)} months ago`;
  
  return date.toLocaleDateString();
};

/**
 * Utility function to get job type badge color
 */
export const getJobTypeBadgeColor = (jobType) => {
  const colors = {
    'full-time': 'bg-green-100 text-green-800 border-green-200',
    'part-time': 'bg-blue-100 text-blue-800 border-blue-200',
    'contract': 'bg-purple-100 text-purple-800 border-purple-200',
    'temporary': 'bg-orange-100 text-orange-800 border-orange-200',
    'internship': 'bg-pink-100 text-pink-800 border-pink-200',
    'remote': 'bg-indigo-100 text-indigo-800 border-indigo-200'
  };
  
  return colors[jobType] || 'bg-gray-100 text-gray-800 border-gray-200';
};