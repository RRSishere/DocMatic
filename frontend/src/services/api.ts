// DocMatic/frontend/src/services/api.ts
import axios, { AxiosError,AxiosResponse, InternalAxiosRequestConfig, AxiosHeaders } from 'axios';

// No need for CustomAxiosRequestConfig as _retry is removed
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // IMPORTANT: Your backend API base URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach access token to outgoing requests
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = localStorage.getItem("accessToken");

    if (accessToken) {
      if (!config.headers) {
        config.headers = new AxiosHeaders();
      }
      config.headers.set("Authorization", `Bearer ${accessToken}`);
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Interceptor to handle token expiration (without refresh token)
api.interceptors.response.use(
  (response: AxiosResponse) => response, // Type response as AxiosResponse
  async (error: AxiosError) => { // Type error as AxiosError
    // If a 401 occurs, it means the access token is invalid or expired.
    // With no refresh token mechanism, we simply clear session and redirect to login.
    if (error.response && error.response.status === 401) {
      console.log("Access token expired/invalid. Forcing logout.");
      localStorage.clear(); // Clear all tokens (access token, user data)
      window.location.href = '/login'; // Redirect to login page
      return Promise.reject(error); // Reject the original request
    }
    return Promise.reject(error);
  }
);

export default api;