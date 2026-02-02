import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';

// Query keys for employer jobs
export const employerJobKeys = {
  all: ['employer-jobs'],
  job: (id) => [...employerJobKeys.all, 'job', id],
};

/**
 * Hook to get all employer jobs
 */
export const useEmployerJobs = (options = {}) => {
  return useQuery({
    queryKey: employerJobKeys.all,
    queryFn: async () => {
      const response = await api.get('/jobs/employer');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    ...options
  });
};

/**
 * Hook to get a single job by ID
 */
export const useJob = (jobId, options = {}) => {
  return useQuery({
    queryKey: employerJobKeys.job(jobId),
    queryFn: async () => {
      const response = await api.get(`/jobs/${jobId}`);
      return response.data;
    },
    enabled: !!jobId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    ...options
  });
};

/**
 * Hook to update a job
 */
export const useUpdateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ jobId, jobData }) => {
      const response = await api.put(`/jobs/update/${jobId}`, jobData);
      return response.data;
    },
    onSuccess: (data, variables) => {
      // Update the specific job in cache
      queryClient.setQueryData(
        employerJobKeys.job(variables.jobId),
        data.job
      );

      // Update the job in the employer jobs list
      queryClient.setQueryData(employerJobKeys.all, (oldData) => {
        if (!oldData) return oldData;
        return oldData.map(job => 
          job._id === variables.jobId ? data.job : job
        );
      });

      // Invalidate related queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
    onError: (error) => {
      console.error('❌ Update job error:', error);
    }
  });
};

/**
 * Hook to create a new job
 */
export const useCreateJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobData) => {
      const response = await api.post('/jobs/create', jobData);
      return response.data;
    },
    onSuccess: (data) => {
      // Add the new job to the employer jobs list
      queryClient.setQueryData(employerJobKeys.all, (oldData) => {
        if (!oldData) return [data.job];
        return [data.job, ...oldData];
      });

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
    onError: (error) => {
      console.error('❌ Create job error:', error);
    }
  });
};

/**
 * Hook to delete a job (if needed in the future)
 */
export const useDeleteJob = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (jobId) => {
      const response = await api.delete(`/jobs/${jobId}`);
      return response.data;
    },
    onSuccess: (data, jobId) => {
      // Remove the job from the employer jobs list
      queryClient.setQueryData(employerJobKeys.all, (oldData) => {
        if (!oldData) return oldData;
        return oldData.filter(job => job._id !== jobId);
      });

      // Remove the specific job from cache
      queryClient.removeQueries({ queryKey: employerJobKeys.job(jobId) });

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
    onError: (error) => {
      console.error('❌ Delete job error:', error);
    }
  });
};