// DocMatic/frontend/src/components/admin/UserManagementMenu.tsx
import React, { useState, useRef, useEffect } from 'react';
import { EllipsisVerticalIcon, Bars3Icon } from '@heroicons/react/24/outline'; // 3-dot or 3-line icon
import styles from './UserManagementMenu.module.css';

interface UserManagementMenuProps {
  onViewUsers: () => void;
  onAddEmployee: () => void;
  // onManageRoles: () => void; // If you add a "Manage Roles" option
}

const UserManagementMenu: React.FC<UserManagementMenuProps> = ({ onViewUsers, onAddEmployee }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleOptionClick = (action: () => void) => {
    action();
    setIsOpen(false); // Close menu after selection
  };

  return (
    <div className={styles.menuContainer} ref={menuRef}>
      <button onClick={() => setIsOpen(!isOpen)} className={styles.menuButton}>
        {/* Using 3-dots icon, you can switch to Bars3Icon for 3 lines */}
        <EllipsisVerticalIcon className={styles.menuIcon} />
      </button>

      {isOpen && (
        <div className={styles.dropdownContent}>
          <button
            onClick={() => handleOptionClick(onViewUsers)}
            className={styles.dropdownItem}
          >
            View All Users
          </button>
          <button
            onClick={() => handleOptionClick(onAddEmployee)}
            className={styles.dropdownItem}
          >
            Add New Employee
          </button>
          {/* Add more options here, e.g., Manage Roles */}
          {/*
          <button
            onClick={() => handleOptionClick(onManageRoles)}
            className={styles.dropdownItem}
          >
            Manage Roles
          </button>
          */}
        </div>
      )}
    </div>
  );
};

export default UserManagementMenu;