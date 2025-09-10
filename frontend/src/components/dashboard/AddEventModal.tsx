// DocMatic/frontend/src/components/dashboard/AddEventModal.tsx
import React, { useState, useEffect } from 'react';
import api from '../../services/api.ts';
import { useAuth } from '../../contexts/AuthContext.tsx'; // To get current user ID
import styles from './AddEventModal.module.css'; // Import CSS Module

interface AddEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEventAdded: () => void; // Callback to refresh calendar events in parent
}

// Define minimal Case interface for dropdown
interface Case {
  id: number;
  caseNumber: string;
  claimNumber: string;
}

const AddEventModal: React.FC<AddEventModalProps> = ({ isOpen, onClose, onEventAdded }) => {
  const { user } = useAuth(); // Get current user for created_by_user_id
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [eventDate, setEventDate] = useState<string>(''); // YYYY-MM-DDTHH:MM format
  const [selectedCaseId, setSelectedCaseId] = useState<number | ''>('');
  const [cases, setCases] = useState<Case[]>([]); // List of cases for dropdown

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Fetch cases for the dropdown when modal opens
      const fetchCases = async () => {
        try {
          // Assuming /api/cases can return a large number of cases for selection
          const response = await api.get('/cases', { params: { limit: 9999, sortBy: 'caseNumber', sortOrder: 'asc' } });
          setCases(response.data.cases as Case[]); // Assuming response.data.cases is the array
          if (response.data.cases.length > 0) {
            setSelectedCaseId(response.data.cases[0].id); // Pre-select first case
          }
        } catch (err: any) {
          console.error('Failed to fetch cases for event modal:', err.response?.data || err.message);
          setErrorMessage('Failed to load cases for event creation.');
        }
      };
      fetchCases();

      // Reset form on open
      setTitle(''); setDescription(''); setEventDate(''); setSelectedCaseId('');
      setErrorMessage(null); setSuccessMessage(null);
    }
  }, [isOpen]); // Re-run when modal opens/closes

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!user || !user.id) {
      setErrorMessage('User not authenticated.');
      setIsLoading(false);
      return;
    }
    if (!selectedCaseId) {
      setErrorMessage('Please select a case.');
      setIsLoading(false);
      return;
    }

    try {
      await api.post('/calendar/events', {
        caseId: selectedCaseId,
        title,
        description,
        eventDate,
        createdByUserId: user.id // Pass the current user's ID
      });
      setSuccessMessage('Calendar event added successfully!');
      onEventAdded(); // Trigger refresh in parent
      // setTimeout(onClose, 1500); // Optionally close modal after a short delay
    } catch (err: any) {
      console.error('Failed to add event:', err.response?.data || err.message);
      setErrorMessage(err.response?.data?.message || 'Failed to add event. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null; // Don't render if not open

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Add New Calendar Event</h2>
          <button onClick={onClose} className={styles.closeButton}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className={styles.formGroup}>
          {errorMessage && <div className={styles.alertError}>{errorMessage}</div>}
          {successMessage && <div className={`${styles.alertError}`} style={{backgroundColor: '#d4edda', borderColor: '#28a745', color: '#155724'}}>{successMessage}</div>}

          <div className="grid grid-cols-1 gap-4"> {/* Simple grid for form fields */}
            <div>
              <label htmlFor="case" className={styles.formLabel}>Case</label>
              <select id="case" value={selectedCaseId} onChange={(e) => setSelectedCaseId(Number(e.target.value))} required className={styles.inputField}>
                <option value="" disabled>Select Case</option>
                {cases.map(c => (
                  <option key={c.id} value={c.id}>{c.caseNumber} - {c.claimNumber}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="title" className={styles.formLabel}>Title</label>
              <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} required className={styles.inputField} />
            </div>
            <div>
              <label htmlFor="description" className={styles.formLabel}>Description</label>
              <textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className={styles.inputField} rows={3}></textarea>
            </div>
            <div>
              <label htmlFor="eventDate" className={styles.formLabel}>Date & Time</label>
              <input type="datetime-local" id="eventDate" value={eventDate} onChange={(e) => setEventDate(e.target.value)} required className={styles.inputField} />
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} className={styles.btnSecondary} disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className={styles.btnPrimary} disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEventModal;