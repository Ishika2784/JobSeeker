const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  searchExternalJobs,
  getExternalJobDetails,
  getPopularSearches,
  getSearchSuggestions,
  getCacheStats,
  clearCache,
  healthCheck
} = require('../controllers/externalJobController');

/**
 * Public routes (no authentication required)
 */

// Search external jobs
router.get('/search', searchExternalJobs);

// Get job details
router.get('/job/:jobId', getExternalJobDetails);

// Get search suggestions
router.get('/suggestions', getSearchSuggestions);

// Get popular searches
router.get('/popular', getPopularSearches);

// Health check
router.get('/health', healthCheck);

/**
 * Protected routes (authentication required)
 */

// Get cache statistics (for logged-in users to see performance)
router.get('/cache/stats', authMiddleware, getCacheStats);

/**
 * Admin routes (would need admin middleware in production)
 */

// Clear cache
router.delete('/cache', authMiddleware, clearCache);

module.exports = router;