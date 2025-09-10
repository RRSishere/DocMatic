// DocMatic/frontend/src/components/admin/UserManagementTable.tsx
import React from 'react';
import styles from './UserManagementTable.module.css'; // Import CSS Module

// Define the User interface based on your backend's User schema
interface User {
  id: number;
  firstname: string;
  midname : string;
  lastname: string;
  email: string;
  role: string; // The role name string (e.g., "Admin", "Manager")
  roleId: number; // The role ID
  phone?: string;
  address?: string;
  empId?: string; // Specific to employees
  twoFactorEnabled: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

// Define props for the UserManagementTable component
interface UserManagementTableProps {
  users: User[]; // Array of user objects to display
  // Add props for actions like onEditUser, onDeleteUser if you implement them
  // onEditUser: (userId: number) => void;
  // onDeleteUser: (userId: number) => void;
}

const UserManagementTable: React.FC<UserManagementTableProps> = ({ users }) => {
  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead className={styles.tableHead}>
          <tr>
            <th scope="col" className={styles.tableHeadTh}>S.No</th>
            <th scope="col" className={styles.tableHeadTh}>Name</th>
            <th scope="col" className={styles.tableHeadTh}>Email</th>
            <th scope="col" className={styles.tableHeadTh}>Role</th>
            <th scope="col" className={styles.tableHeadTh}>Phone</th>
            <th scope="col" className={styles.tableHeadTh}>Address</th>
            <th scope="col" className={styles.tableHeadTh}>Emp ID</th> {/* Added Emp ID column */}
            <th scope="col" className={styles.tableHeadTh}>2FA</th>
            <th scope="col" className={styles.tableHeadTh}>Actions</th>
          </tr>
        </thead>
        <tbody className={styles.tableBody}>
          {users.map((user) => (
            <tr key={user.id}>
              <td className={`${styles.tableBodyTd} ${styles.link}`}>{user.id}</td> {/* Example of applying 'link' style */}
              <td className={styles.tableBodyTd}>{user.firstname} {user.midname} {user.lastname}</td>
              <td className={styles.tableBodyTd}>{user.email}</td>
              <td className={styles.tableBodyTd}>{user.role || 'N/A'}</td>
              <td className={styles.tableBodyTd}>{user.phone || 'N/A'}</td>
              <td className={styles.tableBodyTd}>{user.address || 'N/A'}</td>
              <td className={styles.tableBodyTd}>{user.empId || 'N/A'}</td> {/* Display Emp ID */}
              <td className={styles.tableBodyTd}>{user.twoFactorEnabled ? 'Enabled' : 'Disabled'}</td>
              <td className={styles.tableBodyTd}>
                <button
                  // onClick={() => onEditUser(user.id)} // Example edit action
                  className={styles.actionButton}
                >
                  Edit
                </button>
                <button
                  // onClick={() => onDeleteUser(user.id)} // Example delete action
                  className={styles.deleteButton}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserManagementTable;