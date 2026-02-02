const axios = require('axios');
const NodeCache = require('node-cache');

// Cache configuration: 15 minutes TTL, check period every 10 minutes
const cache = new NodeCache({ 
  stdTTL: 900, // 15 minutes
  checkperiod: 600, // 10 minutes
  useClones: false 
});

class ExternalJobService {
  constructor() {
    this.arbeitnowConfig = {
      baseURL: 'https://www.arbeitnow.com/api',
      timeout: 10000 // 10 seconds timeout
    };
  }

  /**
   * Generate cache key for job search parameters
   */
  generateCacheKey(params) {
    const { query, location, remote, page, limit } = params;
    return `jobs:arbeitnow:${query || 'all'}:${location || 'all'}:${remote ? 'remote' : 'all'}:${page || 1}:${limit || 10}`;
  }

  /**
   * Search jobs using Arbeitnow API (free, no API key required)
   */
  async searchJobsArbeitnow(params) {
    try {
      const { query = '', location = '', remote = false, page = 1, limit = 10 } = params;

      const response = await axios.get('/job-board-api', {
        baseURL: this.arbeitnowConfig.baseURL,
        timeout: this.arbeitnowConfig.timeout
      });

      if (!response.data || !response.data.data) {
        throw new Error('Invalid response from Arbeitnow API');
      }

      let jobs = response.data.data;

      // Apply filters
      if (query) {
        jobs = jobs.filter(job => 
          job.title.toLowerCase().includes(query.toLowerCase()) ||
          job.company_name.toLowerCase().includes(query.toLowerCase()) ||
          job.description.toLowerCase().includes(query.toLowerCase())
        );
      }

      if (location) {
        jobs = jobs.filter(job => 
          job.location && job.location.toLowerCase().includes(location.toLowerCase())
        );
      }

      if (remote) {
        jobs = jobs.filter(job => job.remote === true);
      }

      // Apply pagination
      const startIndex = (page - 1) * limit;
      const paginatedJobs = jobs.slice(startIndex, startIndex + limit);
      
      const normalizedJobs = paginatedJobs.map(job => this.normalizeArbeitnowJob(job));
      
      return {
        jobs: normalizedJobs,
        total: jobs.length,
        page: parseInt(page),
        limit: parseInt(limit),
        provider: 'arbeitnow',
        hasMore: startIndex + limit < jobs.length
      };

    } catch (error) {
      console.error('❌ Arbeitnow API Error:', error.message);
      
      // If API fails, return mock data as fallback
      if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
        console.log('🔧 API connection failed, returning mock data');
        return this.getMockArbeitnowData(params);
      }
      
      throw new Error(`Arbeitnow API failed: ${error.message}`);
    }
  }

  /**
   * Main search method with caching and fallback
   */
  async searchJobs(params) {
    const cacheKey = this.generateCacheKey(params);
    
    // Try to get from cache first
    const cachedResult = cache.get(cacheKey);
    if (cachedResult) {
      return {
        ...cachedResult,
        cached: true,
        cacheKey
      };
    }

    try {
      // Use Arbeitnow API
      const result = await this.searchJobsArbeitnow(params);

      // Cache the result
      cache.set(cacheKey, result);

      return {
        ...result,
        cached: false,
        cacheKey
      };

    } catch (error) {
      console.warn('⚠️ Primary provider failed, trying fallback:', error.message);

      try {
        // Try mock data as fallback
        const result = this.getMockArbeitnowData(params);

        // Cache the fallback result with different key
        const fallbackCacheKey = this.generateCacheKey({ ...params, provider: 'mock' });
        cache.set(fallbackCacheKey, result);

        return {
          ...result,
          cached: false,
          cacheKey: fallbackCacheKey,
          fallbackUsed: true
        };

      } catch (fallbackError) {
        console.error('❌ Both providers failed:', {
          primary: error.message,
          fallback: fallbackError.message
        });
        
        throw new Error(`All job providers failed. Primary: ${error.message}, Fallback: ${fallbackError.message}`);
      }
    }
  }

  /**
   * Get job details by external ID
   */
  async getJobDetails(jobId) {
    const cacheKey = `job:arbeitnow:${jobId}`;
    
    // Try cache first
    const cachedJob = cache.get(cacheKey);
    if (cachedJob) {
      return { ...cachedJob, cached: true };
    }

    // Arbeitnow doesn't have a specific job details endpoint
    // We'll need to search and find the job by slug
    try {
      const allJobs = await this.searchJobsArbeitnow({ limit: 100 });
      const job = allJobs.jobs.find(j => j.id === jobId || j.slug === jobId);
      
      if (!job) {
        throw new Error('Job not found');
      }

      // Cache for 1 hour
      cache.set(cacheKey, job, 3600);
      return { ...job, cached: false };

    } catch (error) {
      console.error('❌ Get job details error:', error.message);
      throw new Error(`Failed to get job details: ${error.message}`);
    }
  }

  /**
   * Normalize Arbeitnow job data to our format
   */
  normalizeArbeitnowJob(job) {
    return {
      id: job.slug,
      title: job.title,
      company: job.company_name,
      companyLogo: null,
      location: job.location || 'Not specified',
      description: this.stripHtml(job.description),
      jobType: this.normalizeJobType(job.job_types),
      salaryMin: null,
      salaryMax: null,
      salaryCurrency: null,
      salaryPeriod: null,
      postedDate: job.created_at ? new Date(job.created_at * 1000).toISOString() : null,
      expiryDate: null,
      applyUrl: job.url,
      source: 'Arbeitnow',
      provider: 'arbeitnow',
      remote: job.remote || false,
      benefits: [],
      requirements: [],
      highlights: {
        qualifications: [],
        responsibilities: [],
        benefits: []
      },
      tags: job.tags || [],
      publisher: 'Arbeitnow',
      slug: job.slug,
      originalData: job
    };
  }

  /**
   * Strip HTML tags from description
   */
  stripHtml(html) {
    if (!html) return '';
    return html
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&[^;]+;/g, ' ') // Remove HTML entities
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  /**
   * Normalize job types to consistent format
   */
  normalizeJobType(jobTypes) {
    if (!jobTypes || !Array.isArray(jobTypes) || jobTypes.length === 0) {
      return 'full-time';
    }
    
    const type = jobTypes[0].toLowerCase();
    if (type.includes('full') || type.includes('permanent')) return 'full-time';
    if (type.includes('part')) return 'part-time';
    if (type.includes('contract') || type.includes('freelance')) return 'contract';
    if (type.includes('temp')) return 'temporary';
    if (type.includes('intern')) return 'internship';
    
    return 'full-time';
  }

  /**
   * Generate mock Arbeitnow data for testing
   */
  getMockArbeitnowData(params) {
    const { query = '', location = '', remote = false, page = 1, limit = 10 } = params;
    
    const mockJobs = [
      {
        slug: 'senior-software-engineer-remote-123',
        company_name: 'TechCorp Solutions',
        title: 'Senior Software Engineer (Remote)',
        description: 'We are looking for a Senior Software Engineer to join our dynamic team. You will be responsible for developing scalable web applications using modern technologies like React, Node.js, and MongoDB. This is a fully remote position with flexible working hours.',
        remote: true,
        url: 'https://www.arbeitnow.com/jobs/senior-software-engineer-remote-123',
        tags: ['Remote', 'Software Development', 'JavaScript'],
        job_types: ['Full-time'],
        location: 'Berlin, Germany',
        created_at: Math.floor(Date.now() / 1000) - 2 * 24 * 60 * 60 // 2 days ago
      },
      {
        slug: 'frontend-developer-berlin-456',
        company_name: 'StartupXYZ',
        title: 'Frontend Developer - React & TypeScript',
        description: 'Join our startup as a Frontend Developer and help build the next generation of web applications. Experience with React, TypeScript, and modern CSS frameworks required. We offer competitive salary and equity participation.',
        remote: false,
        url: 'https://www.arbeitnow.com/jobs/frontend-developer-berlin-456',
        tags: ['Frontend', 'React', 'TypeScript'],
        job_types: ['Full-time'],
        location: 'Berlin, Germany',
        created_at: Math.floor(Date.now() / 1000) - 1 * 24 * 60 * 60 // 1 day ago
      },
      {
        slug: 'full-stack-developer-munich-789',
        company_name: 'Digital Solutions GmbH',
        title: 'Full Stack Developer (Node.js + React)',
        description: 'Remote Full Stack Developer position working on e-commerce platforms. Must have experience with both frontend and backend technologies. We use Node.js, React, PostgreSQL, and AWS. Excellent opportunity for career growth.',
        remote: true,
        url: 'https://www.arbeitnow.com/jobs/full-stack-developer-munich-789',
        tags: ['Remote', 'Full Stack', 'Node.js', 'React'],
        job_types: ['Full-time'],
        location: 'Munich, Germany',
        created_at: Math.floor(Date.now() / 1000) - 3 * 24 * 60 * 60 // 3 days ago
      },
      {
        slug: 'devops-engineer-hamburg-101',
        company_name: 'CloudTech Solutions',
        title: 'DevOps Engineer - AWS & Kubernetes',
        description: 'DevOps Engineer to manage cloud infrastructure and CI/CD pipelines. AWS and Kubernetes experience preferred. You will work with modern tools like Docker, Terraform, and Jenkins. Hybrid work model available.',
        remote: false,
        url: 'https://www.arbeitnow.com/jobs/devops-engineer-hamburg-101',
        tags: ['DevOps', 'AWS', 'Kubernetes'],
        job_types: ['Full-time'],
        location: 'Hamburg, Germany',
        created_at: Math.floor(Date.now() / 1000) - 4 * 24 * 60 * 60 // 4 days ago
      },
      {
        slug: 'product-manager-remote-202',
        company_name: 'InnovateTech',
        title: 'Product Manager - SaaS Platform',
        description: 'Product Manager role for our growing SaaS platform. You will define product strategy, work with engineering teams, and drive product development. Experience with B2B SaaS products required. Fully remote position.',
        remote: true,
        url: 'https://www.arbeitnow.com/jobs/product-manager-remote-202',
        tags: ['Remote', 'Product Management', 'SaaS'],
        job_types: ['Full-time'],
        location: 'Remote, Germany',
        created_at: Math.floor(Date.now() / 1000) - 5 * 24 * 60 * 60 // 5 days ago
      },
      {
        slug: 'ui-ux-designer-cologne-303',
        company_name: 'DesignStudio Pro',
        title: 'UI/UX Designer - Mobile & Web',
        description: 'UI/UX Designer to create beautiful and intuitive user experiences for mobile and web applications. Proficiency in Figma, Adobe Creative Suite, and user research methods required. Great team culture and benefits.',
        remote: false,
        url: 'https://www.arbeitnow.com/jobs/ui-ux-designer-cologne-303',
        tags: ['Design', 'UI/UX', 'Mobile'],
        job_types: ['Full-time'],
        location: 'Cologne, Germany',
        created_at: Math.floor(Date.now() / 1000) - 6 * 24 * 60 * 60 // 6 days ago
      }
    ];

    // Filter based on search parameters
    let filteredJobs = mockJobs;
    
    if (query) {
      filteredJobs = filteredJobs.filter(job => 
        job.title.toLowerCase().includes(query.toLowerCase()) ||
        job.company_name.toLowerCase().includes(query.toLowerCase()) ||
        job.description.toLowerCase().includes(query.toLowerCase())
      );
    }
    
    if (location) {
      filteredJobs = filteredJobs.filter(job => 
        job.location.toLowerCase().includes(location.toLowerCase())
      );
    }
    
    if (remote) {
      filteredJobs = filteredJobs.filter(job => job.remote === true);
    }

    // Paginate
    const startIndex = (page - 1) * limit;
    const paginatedJobs = filteredJobs.slice(startIndex, startIndex + limit);
    
    const normalizedJobs = paginatedJobs.map(job => this.normalizeArbeitnowJob(job));
    
    return {
      jobs: normalizedJobs,
      total: filteredJobs.length,
      page: parseInt(page),
      limit: parseInt(limit),
      provider: 'arbeitnow-mock',
      hasMore: startIndex + limit < filteredJobs.length
    };
  }

  /**
   * Get popular job searches (cached frequently searched terms)
   */
  getPopularSearches() {
    const keys = cache.keys();
    const searches = {};
    
    keys.forEach(key => {
      if (key.startsWith('jobs:')) {
        const parts = key.split(':');
        const query = parts[2];
        if (query !== 'all') {
          searches[query] = (searches[query] || 0) + 1;
        }
      }
    });

    return Object.entries(searches)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([query, count]) => ({ query, count }));
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    const stats = cache.getStats();
    return {
      keys: cache.keys().length,
      hits: stats.hits,
      misses: stats.misses,
      hitRate: stats.hits / (stats.hits + stats.misses) || 0,
      memoryUsage: process.memoryUsage()
    };
  }

  /**
   * Clear cache
   */
  clearCache() {
    cache.flushAll();
  }
}

module.exports = new ExternalJobService();