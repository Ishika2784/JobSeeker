import { useState, useEffect } from 'react';

export default function ExternalJobSearch({ onSearch, initialFilters = {} }) {
  const [filters, setFilters] = useState({
    query: initialFilters.query || '',
    location: initialFilters.location || '',
    remote: initialFilters.remote || false,
  });

  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Popular search terms
  const popularSearches = [
    'Software Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'DevOps Engineer',
    'Product Manager',
    'UI/UX Designer',
    'Data Scientist',
    'Machine Learning Engineer',
    'Mobile Developer'
  ];

  // Handle search
  const handleSearch = () => {
    onSearch(filters);
  };

  // Handle enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Auto-search when filters change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (filters.query || filters.location || filters.remote) {
        handleSearch();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [filters]);

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    setFilters(prev => ({ ...prev, query: suggestion }));
    setShowSuggestions(false);
  };

  // Handle popular search click
  const handlePopularSearchClick = (search) => {
    setFilters(prev => ({ ...prev, query: search }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({ query: '', location: '', remote: false });
  };

  return (
    <div className="bg-neutral-800/50 backdrop-blur-sm rounded-2xl border border-neutral-700/50 p-6 mb-8">
      <div className="space-y-4">
        
        {/* Search Input */}
        <div className="relative">
          <div className="relative">
            <input
              type="text"
              placeholder="Search jobs (e.g., Software Engineer, Product Manager)"
              value={filters.query}
              onChange={(e) => {
                setFilters(prev => ({ ...prev, query: e.target.value }));
                setShowSuggestions(e.target.value.length > 0);
              }}
              onKeyPress={handleKeyPress}
              onFocus={() => setShowSuggestions(filters.query.length > 0)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className="w-full p-4 pl-12 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white placeholder-neutral-400"
            />
            <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Search Suggestions */}
          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-neutral-800 border border-neutral-600 rounded-xl shadow-xl z-10 max-h-60 overflow-y-auto">
              {popularSearches
                .filter(search => search.toLowerCase().includes(filters.query.toLowerCase()))
                .slice(0, 5)
                .map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-4 py-3 hover:bg-neutral-700 transition-colors text-neutral-300 hover:text-white border-b border-neutral-700 last:border-b-0"
                  >
                    <div className="flex items-center gap-3">
                      <svg className="w-4 h-4 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      {suggestion}
                    </div>
                  </button>
                ))
              }
            </div>
          )}
        </div>

        {/* Location and Remote Filter */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Location (e.g., Berlin, Munich, Remote)"
              value={filters.location}
              onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
              onKeyPress={handleKeyPress}
              className="w-full p-4 pl-12 rounded-xl bg-neutral-900/50 border border-neutral-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all text-white placeholder-neutral-400"
            />
            <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.remote}
                onChange={(e) => setFilters(prev => ({ ...prev, remote: e.target.checked }))}
                className="w-5 h-5 rounded border-neutral-600 bg-neutral-900 text-blue-600 focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-neutral-300 font-medium">Remote Only</span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleSearch}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 rounded-xl font-semibold transition-all transform hover:scale-105 text-white"
            >
              Search Jobs
            </button>
            
            {(filters.query || filters.location || filters.remote) && (
              <button
                onClick={clearFilters}
                className="px-4 py-3 bg-neutral-700 hover:bg-neutral-600 rounded-xl font-medium transition-colors text-neutral-300 hover:text-white"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="text-sm text-neutral-500">
            Powered by Arbeitnow
          </div>
        </div>

        {/* Popular Searches */}
        {!filters.query && (
          <div>
            <h3 className="text-sm font-medium text-neutral-400 mb-3">Popular Searches:</h3>
            <div className="flex flex-wrap gap-2">
              {popularSearches.slice(0, 6).map((search, index) => (
                <button
                  key={index}
                  onClick={() => handlePopularSearchClick(search)}
                  className="px-3 py-1 bg-neutral-700/50 hover:bg-neutral-600 rounded-full text-sm text-neutral-300 hover:text-white transition-colors"
                >
                  {search}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}