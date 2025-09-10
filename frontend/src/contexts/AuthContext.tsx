// DocMatic/frontend/src/contexts/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import authService from '../services/authService.ts';
import { useNavigate } from 'react-router-dom';

// 1. Define the structure of the User object returned by the backend
interface AuthUser {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  role: string; // This is the role name string from backend
}

// 2. Define response types (already correct)
export interface Login2FARequiredResponse {
  message: string;
  twoFactorRequired: true;
  userId: number;
}

export interface LoginSuccessResponse {
  accessToken: string;
  //refreshToken: string;
  user: AuthUser;
}

export type LoginResponse = Login2FARequiredResponse | LoginSuccessResponse;

// Helper type guard (already correct)
function isLoginSuccessResponse(data: LoginResponse): data is LoginSuccessResponse {
  return "accessToken" in data && "user" in data;
}

// 3. Context shape (already correct)
interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  twoFactorPending: boolean;
  tempUserId: number | null;
  initialized: boolean; // Indicates if the initial auth check is complete
  login: (email: string, password: string) => Promise<LoginResponse>;
  verify2FA: (otp: string) => Promise<LoginSuccessResponse>;
  resendOTP: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [twoFactorPending, setTwoFactorPending] = useState<boolean>(false);
  const [tempUserId, setTempUserId] = useState<number | null>(null);
  const [initialized, setInitialized] = useState<boolean>(false); // State to track if initial auth check is done

  const navigate = useNavigate();

  // FIX: Refined useEffect to handle persistence on app load
  useEffect(() => {
    const checkAuthStatus = async () => {
      console.log("AuthContext useEffect: Checking auth status on app load (no refresh token mechanism)...");
      const accessToken = localStorage.getItem('accessToken');
      const storedUser = localStorage.getItem('user'); // Get user data stored during login/2FA

      if (accessToken && storedUser) {
        try {
          // In a real app, you'd ideally hit a /users/me endpoint to validate accessToken
          // For simplicity, if token and user data are present, assume authenticated
          setUser(JSON.parse(storedUser) as AuthUser);
          setIsAuthenticated(true);
          console.log("Auth state re-hydrated from localStorage.");
        } catch (error) {
          console.error("Failed to parse stored user data or token invalid:", error);
          localStorage.clear();
          setUser(null);
          setIsAuthenticated(false);
        }
      } else {
        console.log("No valid access token or user data found in localStorage on app load. User is not authenticated.");
        localStorage.clear(); // Ensure clean state
        setUser(null);
        setIsAuthenticated(false);
      }
      setInitialized(true);
      console.log("AuthContext initialization complete. 'initialized' is now true.");
    };

    checkAuthStatus();
  }, []);//only once on component mount

  const login = async (email: string, password: string): Promise<LoginResponse> => {
    try {
      const data: LoginResponse = await authService.login(email, password);

      if ('twoFactorRequired' in data && data.twoFactorRequired) {
        setTwoFactorPending(true);
        setTempUserId(data.userId);
        sessionStorage.setItem("pendingUserId", data.userId.toString());
        navigate('/2fa');
      } else if (isLoginSuccessResponse(data)) {
        localStorage.setItem('accessToken', data.accessToken);
        //localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.user)); // FIX: Store user data in localStorage on successful login
        setUser(data.user);
        setIsAuthenticated(true);
        setTwoFactorPending(false);
        setTempUserId(null);
        // No navigation here, LoginPage's useEffect will handle post-login redirect
      }
      return data;
    } catch (error: any) {
      console.error("Login failed:", error);
      throw error;
    }
  };

  const verify2FA = async (otp: string): Promise<LoginSuccessResponse> => {
    try {
      const userId = tempUserId ?? Number(sessionStorage.getItem("pendingUserId"));
      const data: LoginSuccessResponse = await authService.verify2FA(otp, userId);

      localStorage.setItem('accessToken', data.accessToken);
      //localStorage.setItem('refreshToken', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user)); // FIX: Store user data in localStorage after 2FA

      setUser(data.user);
      setIsAuthenticated(true);
      setTwoFactorPending(false);
      setTempUserId(null);
      sessionStorage.removeItem("pendingUserId"); // Clear temp user ID from session storage

      navigate('/dashboard'); // Navigate to dashboard after successful 2FA
      return data;
    } catch (error: any) {
      console.error("2FA verification failed:", error);
      throw error;
    }
  };

  const resendOTP = async () => {
    try {
      const userId = tempUserId ?? Number(sessionStorage.getItem("pendingUserId"));
      await authService.resendOTP(userId);
    } catch (error: any) {
      console.error("Resend OTP failed:", error);
      throw error;
    }
  };

  const logout = async () => {
    await authService.logout();
    localStorage.clear(); // Clears all items, including 'user'
    setUser(null);
    setIsAuthenticated(false);
    setTwoFactorPending(false);
    setTempUserId(null);
    sessionStorage.removeItem("pendingUserId");
    navigate('/login');
  };

  const value: AuthContextType = {
    user,
    isAuthenticated,
    twoFactorPending,
    tempUserId,
    initialized, // Expose initialized state
    login,
    verify2FA,
    resendOTP,
    logout,
  };

  // FIX: Conditionally render children only after initialization is complete
  if (!initialized) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-100">Loading application...</div>;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};