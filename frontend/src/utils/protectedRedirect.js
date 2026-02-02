import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

/**
 * Custom hook for protected redirects
 * Redirects to login if not authenticated, otherwise to target route
 */
export const useProtectedRedirect = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading } = useUser();

  const redirectTo = (targetRoute, queryParams = {}) => {
    // Don't redirect while loading
    if (loading) {
      return;
    }

    if (!isAuthenticated) {
      // Redirect to login
      navigate('/login');
      return;
    }

    // Build query string if params provided
    const queryString = Object.keys(queryParams).length > 0 
      ? '?' + new URLSearchParams(queryParams).toString()
      : '';

    // Redirect to target route with query params
    navigate(targetRoute + queryString);
  };

  return { 
    redirectTo, 
    isAuthenticated, 
    loading,
    user 
  };
};

/**
 * Utility function to check authentication status (without hooks)
 */
export const isUserAuthenticated = () => {
  try {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user && JSON.parse(user)?._id);
  } catch (error) {
    console.error('Auth check error:', error);
    return false;
  }
};