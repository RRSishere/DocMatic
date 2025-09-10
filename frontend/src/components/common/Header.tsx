// DocMatic/frontend/src/components/common/Header.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import api from '../../services/api.ts';
import docmaticLogo from '../../assets/images/image.png';
import { BellIcon } from '@heroicons/react/24/outline';
import UserManagementMenu from '../admin/UserManagementMenu.tsx'; // FIX: Import UserManagementMenu
import styles from './Header.module.css';

// Define Notification interface
interface Notification {
  id: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// Define props for Header to receive callbacks for Admin actions
interface HeaderProps {
  onViewUsers?: () => void;
  onAddEmployee?: () => void;
  currentView?: string;
}

const Header: React.FC<HeaderProps> = ({ onViewUsers, onAddEmployee }) => {
  const { user, logout } = useAuth();
  const [notificationCount, setNotificationCount] = useState<number>(0);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (user) {
        try {
          const response = await api.get('/notifications', { params: { isRead: false } });
          setNotificationCount(response.data.length);
          setNotifications(response.data);
        } catch (error) {
          console.error("Failed to fetch notifications:", error);
        }
      }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      setNotificationCount(0);
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      setShowNotifications(false);
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  return (
    <header className={styles.header}>
      {/* Left Section: Logo & Brand Name */}
      <div className={styles.brandSection}>
        <img src={docmaticLogo} alt="Docmatic Logo" className={styles.logo} />
        <span className={styles.brandName}>Docmatic</span>
      </div>

      {/* Middle Section: Navigation Links */}
      <nav className={styles.navbarNav}>
        {user?.role === 'Admin' || user?.role === 'Super Admin' ? (
          <a href="/admin/dashboard" className={styles.navLink}>Dashboard</a>
        ) : (
          <a href="/dashboard" className={styles.navLink}>Dashboard</a>
        )}
        <a href="/aaa-cases" className={styles.navLink}>AAA Cases</a>
        <a href="/documents" className={styles.navLink}>Documents</a>
        <a href="/calendar" className={styles.navLink}>Calendar</a>
        <a href="/reports" className={styles.navLink}>Reports</a>
      </nav>

      {/* Right Section: User & Notifications */}
      <div className={styles.rightSection}>
        {/* NEW: User Management Menu - only for Admin/Super Admin */}
        {(user?.role === 'Admin' || user?.role === 'Super Admin') && (
          <UserManagementMenu // FIX: Use UserManagementMenu
            onViewUsers={onViewUsers || (() => {})}
            onAddEmployee={onAddEmployee || (() => {})}
          />
        )}

        {/* Notifications */}
        <div className={styles.relative}>
          <button onClick={() => setShowNotifications(!showNotifications)} className={styles.notificationBellBtn}>
            <BellIcon className={styles.bellIcon} />
            {notificationCount > 0 && (
              <span className={styles.notificationCountBadge}>
                {notificationCount}
              </span>
            )}
          </button>
          {showNotifications && (
            <div className={styles.notificationDropdown}>
              <div className={styles.notificationDropdownHeader}>Notifications</div>
              {notifications.length > 0 ? (
                notifications.map(n => (
                  <div key={n.id} className={styles.notificationItem}>
                    {n.message}
                    <span className={styles.notificationTimestamp}>{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <div className={styles.noNotifications}>No new notifications.</div>
              )}
              {notificationCount > 0 && (
                <button onClick={handleMarkAllAsRead} className={styles.markAllReadBtn}>
                  Mark all as read
                </button>
              )}
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className={styles.userProfileSection}>
          <div className={styles.userInitialsCircle}>
            {user?.firstname?.charAt(0)}{user?.lastname?.charAt(0)}
          </div>
          <span className={styles.userName}>{user?.firstname} {user?.lastname}</span>
          <button onClick={logout} className={styles.logoutBtn}>Logout</button>
        </div>
      </div>
    </header>
  );
};

export default Header;