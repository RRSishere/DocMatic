// DocMatic/frontend/src/components/admin/AddEmployeeModal.tsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api.ts';
import styles from './AddEmployeeModal.module.css'; // Import CSS Module

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEmployeeAdded: () => void; // Callback to refresh user list
}

// Define interface for Role (from backend)
interface Role {
  id: number;
  name: string;
}

const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({ isOpen, onClose, onEmployeeAdded }) => {
  const [firstname, setFirstname] = useState<string>('');
  const [midname, setMidname] = useState<string>('');
  const [lastname, setLastname] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [empId, setEmpId] = useState<string>('');
  const [roleId, setRoleId] = useState<number | ''>(''); // Role ID for the new employee
  const [roles, setRoles] = useState<Role[]>([]); // Available roles from API

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Fetch roles when modal opens
      const fetchRoles = async () => {
        try {
          const response = await api.get('/users/roles');
          // Filter for employee roles only
          const employeeRoles = response.data.filter((role: Role) =>
            ['Admin', 'Manager', 'Examiner'].includes(role.name)
          );
          setRoles(employeeRoles);
          if (employeeRoles.length > 0) {
            setRoleId(employeeRoles[0].id); // Pre-select first employee role
          }
        } catch (err: any) {
          console.error('Failed to fetch roles:', err.response?.data || err.message);
          setErrorMessage('Failed to load roles for employee creation.');
        }
      };
      fetchRoles();
      // Reset form on open
      setFirstname(''); setMidname(''); setLastname(''); setEmail('');
      setPhone(''); setAddress(''); setPassword(''); setEmpId('');
      setErrorMessage(null); setSuccessMessage(null);
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!roleId) {
      setErrorMessage('Please select a role.');
      setIsLoading(false);
      return;
    }

    try {
      await api.post('/users', {
        firstname, midname, lastname, phone, email, address, password, roleId, empId
      });
      setSuccessMessage('Employee added successfully!');
      onEmployeeAdded(); // Trigger refresh in parent
      // Optionally close modal after a delay or on user action
      setTimeout(onClose, 1500);
    } catch (err: any) {
      console.error('Failed to add employee:', err.response?.data || err.message);
      setErrorMessage(err.response?.data?.message || 'Failed to add employee. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Add New Employee</h2>
          <button onClick={onClose} className={styles.closeButton}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.formGroup}>
          {errorMessage && <div className={styles.alertError}>{errorMessage}</div>}
          {successMessage && <div className={`${styles.alertError}`} style={{backgroundColor: '#d4edda', borderColor: '#28a745', color: '#155724'}}>{successMessage}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> {/* Use grid for layout */}
            <div>
              <label htmlFor="firstname" className={styles.formLabel}>First Name</label>
              <input type="text" id="firstname" value={firstname} onChange={(e) => setFirstname(e.target.value)} required className={styles.inputField} />
            </div>
            <div>
              <label htmlFor="midname" className={styles.formLabel}>Middle Name</label>
              <input type="text" id="midname" value={midname} onChange={(e) => setMidname(e.target.value)} className={styles.inputField} />
            </div>
            <div>
              <label htmlFor="lastname" className={styles.formLabel}>Last Name</label>
              <input type="text" id="lastname" value={lastname} onChange={(e) => setLastname(e.target.value)} required className={styles.inputField} />
            </div>
            <div>
              <label htmlFor="email" className={styles.formLabel}>Email</label>
              <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={styles.inputField} />
            </div>
            <div>
              <label htmlFor="phone" className={styles.formLabel}>Phone</label>
              <input type="tel" id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className={styles.inputField} />
            </div>
            <div>
              <label htmlFor="address" className={styles.formLabel}>Address</label>
              <input type="text" id="address" value={address} onChange={(e) => setAddress(e.target.value)} className={styles.inputField} />
            </div>
            <div>
              <label htmlFor="empId" className={styles.formLabel}>Employee ID</label>
              <input type="text" id="empId" value={empId} onChange={(e) => setEmpId(e.target.value)} required className={styles.inputField} />
            </div>
            <div>
              <label htmlFor="role" className={styles.formLabel}>Role</label>
              <select id="role" value={roleId} onChange={(e) => setRoleId(Number(e.target.value))} required className={styles.inputField}>
                {roles.map(role => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2"> {/* Password takes full width */}
              <label htmlFor="password" className={styles.formLabel}>Password</label>
              <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className={styles.inputField} />
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.btnSecondary} disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className={styles.btnPrimary} disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEmployeeModal;