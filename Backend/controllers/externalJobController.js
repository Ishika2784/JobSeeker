const externalJobService = require('../services/externalJobService');

/**
 * Search external jobs with filters
 */
exports.searchExternalJobs = async (req, res) => {
  try {
    const {
      query = '',
      location = '',
      remote = false,
      page = 1,
      limit = 10
    } = req.query;

    // Validate parameters
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit))); // Max 50 jobs per request
    const isRemote = remote === 'true' || remote === true;

    const searchParams = {
      query: query.trim(),
      location: location.trim(),
      remote: isRemote,
      page: pageNum,
      limit: limitNum
    };

    const result = await externalJobService.searchJobs(searchParams);

    // Add metadata
    const response = {
      success: true,
      data: {
        jobs: result.jobs,
        pagination: {
          page: result.page,
          limit: result.limit,
          total: result.total,
          hasMore: result.hasMore,
          totalPages: Math.ceil(result.total / result.limit)
        },
        filters: {
          query: query || null,
          location: location || null,
          remote: isRemote
        },
        meta: {
          provider: result.provider,
          cached: result.cached,
          cacheKey: result.cacheKey,
          fallbackUsed: result.fallbackUsed || false,
          searchTime: new Date().toISOString(),
          resultsFound: result.jobs.length
        }
      }
    };

    res.json(response);

  } catch (error) {
    console.error('❌ External job search error:', error);
    
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to search external jobs',
        details: error.message,
        code: 'EXTERNAL_JOB_SEARCH_FAILED'
      },
      data: {
        jobs: [],
        pagination: {
          page: parseInt(req.query.page) || 1,
          limit: parseInt(req.query.limit) || 10,
          total: 0,
          hasMore: false,
          totalPages: 0
        }
      }
    });
  }
};

/**
 * Get external job details by ID
 */
exports.getExternalJobDetails = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { provider = 'jsearch' } = req.query;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Job ID is required',
          code: 'MISSING_JOB_ID'
        }
      });
    }

    console.log('📄 External job details request:', { jobId, provider });

    const job = await externalJobService.getJobDetails(jobId, provider);

    res.json({
      success: true,
      data: {
        job,
        meta: {
          provider,
          cached: job.cached,
          retrievedAt: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    console.error('❌ External job details error:', error);
    
    res.status(404).json({
      success: false,
      error: {
        message: 'Job not found or unavailable',
        details: error.message,
        code: 'EXTERNAL_JOB_NOT_FOUND'
      }
    });
  }
};

/**
 * Get popular job searches
 */
exports.getPopularSearches = async (req, res) => {
  try {
    const popularSearches = externalJobService.getPopularSearches();
    
    res.json({
      success: true,
      data: {
        searches: popularSearches,
        meta: {
          generatedAt: new Date().toISOString(),
          basedOnCache: true
        }
      }
    });

  } catch (error) {
    console.error('❌ Popular searches error:', error);
    
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to get popular searches',
        details: error.message,
        code: 'POPULAR_SEARCHES_FAILED'
      }
    });
  }
};

/**
 * Get job search suggestions based on query
 */
exports.getSearchSuggestions = async (req, res) => {
  try {
    const { q = '' } = req.query;
    
    if (!q || q.length < 2) {
      return res.json({
        success: true,
        data: {
          suggestions: [],
          meta: {
            query: q,
            minLength: 2
          }
        }
      });
    }

    // Common job search suggestions
    const commonSuggestions = [
      'software engineer',
      'data scientist',
      'product manager',
      'frontend developer',
      'backend developer',
      'full stack developer',
      'devops engineer',
      'ui/ux designer',
      'marketing manager',
      'sales representative',
      'business analyst',
      'project manager',
      'customer success',
      'data analyst',
      'machine learning engineer'
    ];

    const suggestions = commonSuggestions
      .filter(suggestion => 
        suggestion.toLowerCase().includes(q.toLowerCase())
      )
      .slice(0, 8);

    res.json({
      success: true,
      data: {
        suggestions,
        meta: {
          query: q,
          count: suggestions.length
        }
      }
    });

  } catch (error) {
    console.error('❌ Search suggestions error:', error);
    
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to get search suggestions',
        details: error.message,
        code: 'SEARCH_SUGGESTIONS_FAILED'
      }
    });
  }
};

/**
 * Get cache statistics (admin only)
 */
exports.getCacheStats = async (req, res) => {
  try {
    // In a real app, you'd check if user is admin
    const stats = externalJobService.getCacheStats();
    
    res.json({
      success: true,
      data: {
        cache: stats,
        meta: {
          retrievedAt: new Date().toISOString()
        }
      }
    });

  } catch (error) {
    console.error('❌ Cache stats error:', error);
    
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to get cache statistics',
        details: error.message,
        code: 'CACHE_STATS_FAILED'
      }
    });
  }
};

/**
 * Clear cache (admin only)
 */
exports.clearCache = async (req, res) => {
  try {
    // In a real app, you'd check if user is admin
    externalJobService.clearCache();
    
    res.json({
      success: true,
      data: {
        message: 'Cache cleared successfully',
        clearedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Clear cache error:', error);
    
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to clear cache',
        details: error.message,
        code: 'CLEAR_CACHE_FAILED'
      }
    });
  }
};

/**
 * Health check for external job services
 */
exports.healthCheck = async (req, res) => {
  try {
    const cacheStats = externalJobService.getCacheStats();
    
    // Test a simple search to verify API connectivity
    const testResult = await externalJobService.searchJobs({
      query: 'test',
      limit: 1
    });

    res.json({
      success: true,
      data: {
        status: 'healthy',
        services: {
          cache: {
            status: 'operational',
            keys: cacheStats.keys,
            hitRate: cacheStats.hitRate
          },
          externalApi: {
            status: 'operational',
            provider: testResult.provider,
            responseTime: 'fast'
          }
        },
        meta: {
          checkedAt: new Date().toISOString(),
          version: '1.0.0'
        }
      }
    });

  } catch (error) {
    console.error('❌ Health check error:', error);
    
    res.status(503).json({
      success: false,
      data: {
        status: 'unhealthy',
        services: {
          cache: { status: 'unknown' },
          externalApi: { status: 'error', error: error.message }
        }
      },
      error: {
        message: 'Service health check failed',
        details: error.message,
        code: 'HEALTH_CHECK_FAILED'
      }
    });
  }
};