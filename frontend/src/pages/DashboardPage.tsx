// DocMatic/frontend/src/pages/DashboardPage.tsx
import React from 'react';
import { useAuth } from '../contexts/AuthContext.tsx'; // Import useAuth to get user info and logout function

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth(); // Get user object and logout function from AuthContext

  // Safely access user properties, handling null/undefined
  const userName = user?.firstname || 'Guest';
  const userRole = user?.role || 'user'; // FIX: Access user.role directly as it's a string

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f3f4f6', /* bg-gray-100 */
      fontFamily: 'Inter, sans-serif'
    }}>
      <h1 style={{
        fontSize: '2.25rem', /* text-4xl */
        fontWeight: 'bold',
        color: '#1f2937' /* text-gray-900 */
      }}>
        Welcome to the Dashboard, {userName}!
      </h1>
      <p style={{
        fontSize: '1.125rem', /* text-lg */
        color: '#4b5563', /* text-gray-600 */
        marginTop: '0.5rem' /* mt-2 */
      }}>
        You are logged in as a {userRole}.
      </p>
      <button
        onClick={logout}
        style={{
          marginTop: '1.5rem', /* mt-6 */
          padding: '0.75rem 1.5rem', /* px-6 py-3 */
          backgroundColor: '#dc2626', /* bg-red-600 */
          color: 'white',
          borderRadius: '0.375rem', /* rounded-md */
          boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)', /* shadow-lg */
          cursor: 'pointer',
          border: 'none'
        }}
      >
        Logout
      </button>
    </div>
  );
};

export default DashboardPage;