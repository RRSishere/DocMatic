// DocMatic/frontend/src/pages/AdminDashboardPage.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.ts';
import Header from '../components/common/Header.tsx';
import UserManagementTable from '../components/admin/UserManagementTable.tsx';
import AddEmployeeModal from '../components/admin/AddEmployeeModal.tsx';
import CaseSummaryPanel from '../components/dashboard/CaseSummaryPanel.tsx';
import DueSummaryPanel from '../components/dashboard/DueSummaryPanel.tsx';
import CalendarWidget from '../components/dashboard/CalendarWidget.tsx';
import AllCasesTable from '../components/dashboard/AllCasesTable.tsx';
import styles from './AdminDashboard.module.css';

// Define the User interface (should match backend response)
interface User {
  id: number;
  firstname: string;
  midname: string;
  lastname: string;
  email: string;
  role: string;
  roleId: number;
  phone?: string;
  address?: string;
  empId?: string;
  twoFactorEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// Define possible views within the Admin Dashboard's main content area
type AdminDashboardView = 'overview' | 'userList' | 'addEmployee';

const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(true);
  const [errorUsers, setErrorUsers] = useState<string | null>(null);
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState<boolean>(false);
  const [currentAdminView, setCurrentAdminView] = useState<AdminDashboardView>('overview'); // State to control main content view

  const fetchUsers = useCallback(async () => {
    try {
      setLoadingUsers(true);
      setErrorUsers(null);
      const response = await api.get('/users');
      setUsers(response.data as User[]);
    } catch (err: any) {
      console.error('Failed to fetch users:', err.response?.data || err.message);
      setErrorUsers(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (!user || (user.role !== 'Admin' && user.role !== 'Super Admin')) {
      navigate('/dashboard');
      return;
    }
    // Only fetch users if the view is 'userList'
    if (currentAdminView === 'userList') {
      fetchUsers();
    }
  }, [user, navigate, fetchUsers, currentAdminView]);

  if (!user || (user.role !== 'Admin' && user.role !== 'Super Admin')) {
    return (
      <div className={`${styles.pageContainer} ${styles.unauthorized}`}>
        <div className={styles.alertError}>
          <h2 className={styles.alertTitle}>Unauthorized Access</h2>
          <p>You do not have permission to view this page.</p>
          <button onClick={logout} className={styles.btnPrimary}>Go to Login</button>
        </div>
      </div>
    );
  }

  const handleEmployeeAdded = () => {
    fetchUsers(); // Refresh the list of users
    setShowAddEmployeeModal(false); // Close the modal
    setCurrentAdminView('userList'); // Go back to list view after adding
  };

  const handleViewUsers = () => {
    setCurrentAdminView('userList');
    setShowAddEmployeeModal(false); // Ensure modal is closed
  };

  const handleAddEmployee = () => {
    setCurrentAdminView('addEmployee');
    setShowAddEmployeeModal(true); // Open the modal
  };

  // NEW: Function to handle modal closure from within the modal itself
  const handleModalClose = () => {
    setShowAddEmployeeModal(false); // Close the modal
    setCurrentAdminView('overview'); // FIX: Reset view to overview when modal is closed
  };

  return (
    <div className={styles.pageContainer}>
      <Header onViewUsers={handleViewUsers} onAddEmployee={handleAddEmployee} />
      <main className={styles.mainContent}>
        <div className={styles.dashboardGrid}>
          {/* Main Content Area - Conditionally rendered */}
          {/* Only render the dashboard overview or user management based on currentAdminView */}
          {currentAdminView === 'overview' && (
            <>
              {/* Top Row: Case Summary & Calendar */}
              <div className={styles.caseSummaryCalendarRow}>
                <div className={styles.caseSummaryCol}>
                  <CaseSummaryPanel />
                </div>
                <div className={styles.calendarCol}>
                  <CalendarWidget />
                </div>
              </div>

              {/* Middle Row: Due Summary & Defense Summary */}
              <div className={styles.dueDefenseSummaryRow}>
                <DueSummaryPanel />
              </div>

              {/* Bottom Row: All Cases Table */}
             
            </>
          )}

          {currentAdminView === 'userList' && (
            <div className={styles.userManagementSection}>
              <div className={styles.userManagementHeader}>
                <h2 className={styles.userManagementTitle}>All Users</h2>
              </div>
              {loadingUsers && <p className={styles.statusMessage}>Loading users...</p>}
              {errorUsers && <p className={`${styles.statusMessage} ${styles.errorMessage}`}>Error: {errorUsers}</p>}
              {!loadingUsers && !errorUsers && users.length > 0 && (
                <UserManagementTable users={users} />
              )}
              {!loadingUsers && !errorUsers && users.length === 0 && (
                <p className={styles.statusMessage}>No users found.</p>
              )}
            </div>
          )}

          {/* The modal is always rendered but its visibility is controlled by isOpen prop */}
          <AddEmployeeModal
            isOpen={showAddEmployeeModal && currentAdminView === 'addEmployee'}
            onClose={handleModalClose} // FIX: Pass the new handleModalClose function
            onEmployeeAdded={handleEmployeeAdded}
          />
        </div>
      </main>
    </div>
  );
};

export default AdminDashboardPage;