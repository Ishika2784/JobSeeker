import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ExternalJobSearch from '../components/ExternalJobSearch';
import ExternalJobCard from '../components/ExternalJobCard';
import { useExternalJobSearch, useCacheStats } from '../hooks/useExternalJobs';

export default function ExternalJobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    query: searchParams.get('query') || '',
    location: searchParams.get('location') || '',
    remote: searchParams.get('remote') === 'true' || false,
  });
  const [page, setPage] = useState(1);
  const [allJobs, setAllJobs] = useState([]);

  // Search external jobs
  const { 
    data: searchData, 
    isLoading, 
    error, 
    isFetching 
  } = useExternalJobSearch({ ...filters, page, limit: 12 });

  // Cache stats for performance monitoring
  const { data: cacheStats } = useCacheStats({ enabled: true });

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.query) params.set('query', filters.query);
    if (filters.location) params.set('location', filters.location);
    if (filters.remote) params.set('remote', 'true');
    setSearchParams(params);
  }, [filters, setSearchParams]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
    setAllJobs([]);
  }, [filters]);

  // Accumulate jobs for pagination
  useEffect(() => {
    if (searchData?.data?.jobs) {
      if (page === 1) {
        setAllJobs(searchData.data.jobs);
      } else {
        setAllJobs(prev => [...prev, ...searchData.data.jobs]);
      }
    }
  }, [searchData, page]);

  const handleSearch = (newFilters) => {
    setFilters(newFilters);
  };

  const handleLoadMore = () => {
    if (searchData?.data?.pagination?.hasMore && !isFetching) {
      setPage(prev => prev + 1);
    }
  };

  const handleJobApply = (job) => {
    // Analytics tracking could go here
    console.log('User applied to external job:', job.title, 'at', job.company);
  };

  const jobs = searchData?.data?.jobs || [];
  const pagination = searchData?.data?.pagination || {};
  const meta = searchData?.data?.meta || {};

  return (
    <>
      <Navbar />
      
      <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 text-white">
        <div className="max-w-7xl mx-auto p-4 pt-8">
          
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold mb-2">Jobs from Web</h1>
                <p className="text-neutral-400">
                  Discover opportunities from top job boards and company websites
                </p>
              </div>
              
              {/* Performance Stats */}
              {cacheStats?.data?.cache && (
                <div className="hidden lg:block">
                  <div className="bg-neutral-800/50 rounded-lg p-3 text-sm">
                    <div className="text-neutral-400 mb-1">Cache Performance</div>
                    <div className="text-green-400">
                      {Math.round(cacheStats.data.cache.hitRate * 100)}% hit rate
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Search Component */}
          <ExternalJobSearch 
            onSearch={handleSearch} 
            initialFilters={filters}
          />

          {/* Results Section */}
          <div className="space-y-6">
            
            {/* Results Header */}
            {(jobs.length > 0 || isLoading) && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h2 className="text-xl font-semibold">
                    {isLoading && page === 1 ? 'Searching...' : 'Search Results'}
                  </h2>
                  
                  {meta.resultsFound !== undefined && (
                    <div className="text-neutral-400 text-sm">
                      {allJobs.length} of {pagination.total || 0} jobs
                      {meta.provider && (
                        <span className="ml-2 px-2 py-1 bg-blue-600/20 text-blue-300 rounded text-xs">
                          via {meta.provider}
                        </span>
                      )}
                      {meta.cached && (
                        <span className="ml-2 px-2 py-1 bg-green-600/20 text-green-300 rounded text-xs">
                          cached
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Fallback indicator */}
                {meta.fallbackUsed && (
                  <div className="px-3 py-1 bg-orange-600/20 text-orange-300 rounded-full text-xs border border-orange-500/30">
                    Fallback API used
                  </div>
                )}
              </div>
            )}

            {/* Loading State */}
            {isLoading && page === 1 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, index) => (
                  <div key={index} className="bg-neutral-800/50 rounded-2xl p-6 animate-pulse">
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-neutral-700 rounded-xl"></div>
                      <div className="flex-1">
                        <div className="h-5 bg-neutral-700 rounded mb-2"></div>
                        <div className="h-4 bg-neutral-700 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-neutral-700 rounded w-1/2"></div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-neutral-700 rounded"></div>
                      <div className="h-3 bg-neutral-700 rounded w-5/6"></div>
                      <div className="h-3 bg-neutral-700 rounded w-4/6"></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">⚠️</div>
                <h3 className="text-xl font-semibold mb-2">Search Failed</h3>
                <p className="text-neutral-400 mb-4">
                  {error.message || 'Unable to fetch external jobs at the moment'}
                </p>
                <button
                  onClick={() => window.location.reload()}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-semibold transition-colors"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* No Results */}
            {!isLoading && !error && jobs.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold mb-2">No Jobs Found</h3>
                <p className="text-neutral-400 mb-4">
                  Try adjusting your search criteria or keywords
                </p>
                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => handleSearch({ query: 'software engineer', location: '', remote: false })}
                    className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg transition-colors"
                  >
                    Search Software Engineer
                  </button>
                  <button
                    onClick={() => handleSearch({ query: 'remote', location: '', remote: true })}
                    className="px-4 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg transition-colors"
                  >
                    Search Remote Jobs
                  </button>
                </div>
              </div>
            )}

            {/* Jobs Grid */}
            {allJobs.length > 0 && (
              <>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {allJobs.map((job, index) => (
                    <ExternalJobCard
                      key={`${job.id}-${index}`}
                      job={job}
                      onApply={handleJobApply}
                    />
                  ))}
                </div>

                {/* Load More Button */}
                {pagination.hasMore && (
                  <div className="text-center pt-8">
                    <button
                      onClick={handleLoadMore}
                      disabled={isFetching}
                      className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-neutral-600 disabled:to-neutral-700 rounded-xl font-semibold transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed"
                    >
                      {isFetching ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                          Loading More...
                        </div>
                      ) : (
                        `Load More Jobs (${pagination.total - allJobs.length} remaining)`
                      )}
                    </button>
                  </div>
                )}

                {/* End of Results */}
                {!pagination.hasMore && allJobs.length > 0 && (
                  <div className="text-center pt-8">
                    <div className="text-neutral-400 text-sm">
                      You've reached the end of results ({allJobs.length} jobs shown)
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer Info */}
          {searchData && (
            <div className="mt-12 pt-8 border-t border-neutral-700/50">
              <div className="text-center text-neutral-500 text-sm">
                <p>
                  Jobs sourced from {meta.provider || 'external APIs'} • 
                  Results cached for better performance • 
                  Last updated: {new Date(meta.searchTime || Date.now()).toLocaleTimeString()}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}