// DocMatic/frontend/src/services/authService.ts
import api from './api.ts'; // Assuming api.ts is correctly typed

// 1. Define interfaces for the expected API response data structures

// Interface for the successful login response (before 2FA or after 2FA)
interface LoginSuccessResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    firstname: string;
    lastname: string;
    email: string;
    role: string; // This is the role name string from backend
  };
}

// Interface for the login response when 2FA is required
interface Login2FARequiredResponse {
  message: string;
  twoFactorRequired: true;
  userId: number;
}

// Interface for the resend OTP response
interface ResendOtpResponse {
  message: string;
}


const authService = {
  /**
   * Handles user login by sending credentials to the backend.
   * @param {string} email - The user's email (username).
   * @param {string} password - The user's password.
   * @returns {Promise<LoginSuccessResponse | Login2FARequiredResponse>} Data containing tokens, user info, and 2FA status.
   * @throws {Error} If login fails.
   */
  login: async (email: string, password: string): Promise<LoginSuccessResponse | Login2FARequiredResponse> => {
    try {
      const response = await api.post('/auth/login', { email, password });
      // Assert the type of response.data based on the expected outcomes
      return response.data as LoginSuccessResponse | Login2FARequiredResponse;
    } catch (error: any) { // Type error as 'any' or 'unknown' and handle appropriately
      throw error.response?.data || error.message;
    }
  },

  /**
   * Verifies the 2FA OTP with the backend.
   * @param {string} otp - The One-Time Password entered by the user.
   * @param {string} refreshToken 
   * @param {number} userId - The temporary user ID from the initial login response.
   * @returns {Promise<LoginSuccessResponse>} Data containing new tokens and user info upon successful 2FA verification.
   * @throws {Error} If OTP verification fails.
   */
  // refreshToken: async (refreshToken: string): Promise<LoginSuccessResponse> => {
  //   try {
  //     const response = await api.post('/auth/refresh-token', { refreshToken });
  //     return response.data as LoginSuccessResponse;
  //   } catch (error: any) {
  //     throw error.response?.data || error.message;
  //   }
  // },

  verify2FA: async (otp: string, userId: number): Promise<LoginSuccessResponse> => {
    try {
      const response = await api.post('/auth/2fa/verify', { otp, userId });
      return response.data as LoginSuccessResponse; // Assert the type
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Requests the backend to resend an OTP for 2FA.
   * @param {number} userId - The temporary user ID from the initial login response.
   * @returns {Promise<ResendOtpResponse>} A message indicating OTP resent.
   * @throws {Error} If resend request fails.
   */
  resendOTP: async (userId: number): Promise<ResendOtpResponse> => {
    try {
      const response = await api.post('/auth/2fa/resend', { userId });
      return response.data as ResendOtpResponse; // Assert the type
    } catch (error: any) {
      throw error.response?.data || error.message;
    }
  },

  /**
   * Logs the user out by invalidating their session on the backend and clearing local tokens.
   * @returns {Promise<void>}
   */
  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } catch (error: any) {
      console.error("Logout failed on backend:", error);
      // Even if the API call fails, ensure local storage tokens are cleared for client-side logout
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
  }
};

export default authService;