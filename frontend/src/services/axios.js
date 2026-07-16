import axios from 'axios';
import toast from 'react-hot-toast';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // We can add authorization headers here in the future if auth is added
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Return the response data body directly (format: { success, message, data })
    return response.data;
  },
  (error) => {
    // Extract a user-friendly error message
    const message = error.response?.data?.message || error.message || 'An unexpected error occurred';
    
    // Show error toast notification
    toast.error(message, {
      id: 'api-error-toast', // Prevents duplicate toasts for the same action
    });
    
    return Promise.reject(error);
  }
);

export default axiosInstance;
