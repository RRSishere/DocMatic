// DocMatic/frontend/src/components/cases/AssignCaseModal.tsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import styles from './AssignCaseModal.module.css';

interface AssignCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssignmentComplete: () => void;
  caseId: number; // The ID of the case to assign
}

// Define User interface for employees (with role)
interface EmployeeUser {
  id: number;
  firstname: string;
  lastname: string;
  email: string;
  role: string; // e.g., "Manager", "Examiner"
}

const AssignCaseModal: React.FC<AssignCaseModalProps> = ({ isOpen, onClose, onAssignmentComplete, caseId }) => {
  const { user } = useAuth(); // Current logged-in user to check roles
  const [employees, setEmployees] = useState<EmployeeUser[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [selectedRoleInCase, setSelectedRoleInCase] = useState<string>('Examiner'); // Default to Examiner

  const [loadingEmployees, setLoadingEmployees] = useState<boolean>(true);
  const [loadingAssignment, setLoadingAssignment] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorEmployees, setErrorEmployees] = useState<string | null>(null);


  useEffect(() => {
    if (isOpen) {
      const fetchEmployees = async () => {
        try {
          setLoadingEmployees(true);
          setErrorMessage(null);
          // Fetch users who are eligible to be assigned (e.g., Managers, Examiners)
          const response = await api.get('/users', {
            params: {
              roleNames: ['Manager', 'Examiner', 'AAA Assignee'] // Filter by these roles
            }
          });
          setEmployees(response.data as EmployeeUser[]);
        } catch (err: any) {
          console.error('Failed to fetch employees for assignment:', err.response?.data || err.message);
          setErrorMessage('Failed to load employees for assignment.');
        } finally {
          setLoadingEmployees(false);
        }
      };
      fetchEmployees();

      // Reset form states on open
      setSelectedEmployeeId(null);
      setSelectedRoleInCase('Examiner');
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [isOpen]);

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAssignment(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!selectedEmployeeId) {
      setErrorMessage('Please select an employee to assign.');
      setLoadingAssignment(false);
      return;
    }

    try {
      await api.post(`/cases/${caseId}/assign`, {
        assignments: [{ userId: selectedEmployeeId, roleInCase: selectedRoleInCase }]
      });
      setSuccessMessage('Case assigned successfully!');
      onAssignmentComplete(); // Trigger refresh in parent
      // setTimeout(onClose, 1500); // Optionally close after delay
    } catch (err: any) {
      console.error('Failed to assign case:', err.response?.data || err.message);
      setErrorMessage(err.response?.data?.message || 'Failed to assign case. Please try again.');
    } finally {
      setLoadingAssignment(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Assign Case {caseId}</h2>
          <button onClick={onClose} className={styles.closeButton}>&times;</button>
        </div>

        <form onSubmit={handleAssignSubmit}>
          {errorMessage && <div className={styles.alertError}>{errorMessage}</div>}
          {successMessage && <div className={styles.alertSuccess}>{successMessage}</div>}

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>Select Employee:</label>
            {loadingEmployees && <p className={styles.statusMessage}>Loading employees...</p>}
            {errorEmployees && <p className={`${styles.statusMessage} ${styles.errorMessage}`}>{errorEmployees}</p>}
            {!loadingEmployees && !errorEmployees && employees.length > 0 && (
              <div className={styles.employeeList}>
                {employees.map(employee => (
                  <div
                    key={employee.id}
                    className={`${styles.employeeCard} ${selectedEmployeeId === employee.id ? styles.selected : ''}`}
                    onClick={() => setSelectedEmployeeId(employee.id)}
                  >
                    <div className={styles.employeeInitials}>
                      {employee.firstname?.charAt(0)}{employee.lastname?.charAt(0)}
                    </div>
                    <p className={styles.employeeName}>{employee.firstname} {employee.lastname}</p>
                    <p className={styles.employeeRole}>{employee.role}</p>
                  </div>
                ))}
              </div>
            )}
            {!loadingEmployees && !errorEmployees && employees.length === 0 && (
              <p className={styles.statusMessage}>No eligible employees found.</p>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="roleInCase" className={styles.formLabel}>Role in Case:</label>
            <select
              id="roleInCase"
              value={selectedRoleInCase}
              onChange={(e) => setSelectedRoleInCase(e.target.value)}
              required
              className={styles.inputField}
            >
              <option value="Examiner">Examiner</option>
              <option value="Manager">Manager</option>
              <option value="AAA Assignee">AAA Assignee</option>
              <option value="Reviewer">Reviewer</option>
            </select>
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.btnSecondary} disabled={loadingAssignment}>
              Cancel
            </button>
            <button type="submit" className={styles.btnPrimary} disabled={loadingAssignment || !selectedEmployeeId}>
              {loadingAssignment ? 'Assigning...' : 'Assign Case'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignCaseModal;