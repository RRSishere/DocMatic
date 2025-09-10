// DocMatic/frontend/src/App.tsx
import React, { ReactNode } from 'react';

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage.tsx';
import TwoFactorAuthPage from './pages/TwoFactorAuthPage.tsx';
import ClaimantSignupPage from './pages/claimantSignupPage.tsx'; // Assuming this exists
import DashboardPage from './pages/DashboardPage.tsx'; // Default dashboard for non-admin roles
import AdminDashboardPage from './pages/AdminDashboard.tsx'; // Admin Dashboard page
import CalendarPage from './pages/CalendarPage.tsx';
import AAACasesPage from './pages/AAACasesPage.tsx'; 
// Removed: import ManagerDashboardPage

import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';

interface PrivateRouteProps {
  children: ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const { isAuthenticated, user, twoFactorPending} = useAuth();

  if (twoFactorPending) {
    return <Navigate to="/2fa" />;
  }
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" />;
  }

  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/claimant-signup" element={<ClaimantSignupPage />} />
          <Route path="/2fa" element={<TwoFactorAuthPage />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <DashboardPage /> {/* Default dashboard for Examiner, Claimant, Carrier, AAA Assignee, and Manager */}
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/dashboard" // Route for Admin/Super Admin
            element={
              <PrivateRoute>
                <AdminDashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/calendar" // <--- NEW: Route for the full Calendar Page
            element={
              <PrivateRoute>
                <CalendarPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/aaa-cases" // NEW: Route for AAA Cases Page
            element={
              <PrivateRoute>
                <AAACasesPage />
              </PrivateRoute>
            }
          />

          {/* Redirect root path to login page */}
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;