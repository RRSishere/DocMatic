// DocMatic/frontend/src/pages/AAACasesPage.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.ts'; // Correct way to make API calls to backend
import Header from '../components/common/Header.tsx';
import { ChevronDownIcon, UserPlusIcon } from '@heroicons/react/24/solid';
import AssignCaseModal from '../components/cases/AssignCaseModal.tsx'; // Assign Case Modal
import styles from './AAACasesPage.module.css';

// Define interfaces for the data, matching caseController.js's mapCaseData output
// These interfaces are frontend-side type definitions, not backend models.
interface AssignedUser {
  id: number;
  firstname: string;
  lastname: string;
  roleInCase: string; // From CaseUser junction table
}

interface Insurer {
  id: number;
  name: string;
}

interface Claimant {
  id: number;
  name: string;
}

interface Arbitrator {
  id: number;
  name: string;
}

interface Case {
  id: number;
  caseNumber: string;
  claimNumber: string;
  insurer: Insurer | null; // Can be null if not found
  aaaStatus: string;
  examinerStatus: string;
  amountInDispute: number;
  liability: number;
  injuredParty: Claimant | null;  // Can be null if not found
  applicantAttorneyName?: string;
  assignedUsers?: AssignedUser[]; // Array of assigned users
  arbitrator?: Arbitrator | null; // Can be null
}

const AAACasesPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCases, setTotalCases] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const casesPerPage = 10;

  const [showAssignModal, setShowAssignModal] = useState<boolean>(false);
  const [selectedCaseToAssign, setSelectedCaseToAssign] = useState<number | null>(null);

  const fetchCases = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/cases', {
        params: {
          page: currentPage,
          limit: casesPerPage,
          sortBy: 'created_at',
          sortOrder: 'desc',
          // Add filters here if needed for the AAA Cases page
        },
      });
      setCases(response.data.cases as Case[]); // Assuming response.data.cases is the array
      setTotalCases(response.data.total);
    } catch (err: any) {
      console.error("Failed to fetch cases:", err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to load cases.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only Admin and Manager can access this page
    if (!user || (user.role !== 'Admin' && user.role !== 'Manager')) {
      navigate('/dashboard'); // Redirect if not authorized
      return;
    }
    fetchCases();
  }, [user, navigate, currentPage]);

  const handleAssignClick = (caseId: number) => {
    setSelectedCaseToAssign(caseId);
    setShowAssignModal(true);
  };

  const handleAssignmentComplete = () => {
    setShowAssignModal(false);
    setSelectedCaseToAssign(null);
    fetchCases(); // Refresh cases list after assignment
  };

  const totalPages = Math.ceil(totalCases / casesPerPage);

  return (
    <div className={styles.pageContainer}>
      <Header />
      <main className={styles.mainContent}>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>AAA Cases</h1>
          {/* Add global search/filter bar here later */}
        </div>

        <div className={styles.caseTableContainer}>
          {loading && <p className={styles.statusMessage}>Loading cases...</p>}
          {error && <p className={`${styles.statusMessage} ${styles.errorMessage}`}>{error}</p>}
          {!loading && !error && cases.length > 0 && (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead className={styles.tableHead}>
                  <tr>
                    <th scope="col" className={styles.tableHeadTh}>Case No <ChevronDownIcon className={styles.tableHeadThIcon} /></th>
                    <th scope="col" className={styles.tableHeadTh}>Applicant Attorney</th>
                    <th scope="col" className={styles.tableHeadTh}>Injured Party</th>
                    <th scope="col" className={styles.tableHeadTh}>Insurer Claim No</th>
                    <th scope="col" className={styles.tableHeadTh}>AAA Status</th>
                    <th scope="col" className={styles.tableHeadTh}>Amount In Dispute</th>
                    <th scope="col" className={styles.tableHeadTh}>Liability Available</th>
                    <th scope="col" className={styles.tableHeadTh}>Assigned To</th>
                    <th scope="col" className={styles.tableHeadTh}>Actions</th>
                  </tr>
                </thead>
                <tbody className={styles.tableBody}>
                  {cases.map((caseItem) => (
                    <tr key={caseItem.id}>
                      <td className={`${styles.tableBodyTd} ${styles.link}`}>{caseItem.caseNumber}</td>
                      <td className={styles.tableBodyTd}>{caseItem.applicantAttorneyName || 'N/A'}</td>
                      <td className={styles.tableBodyTd}>{caseItem.injuredParty?.name || 'N/A'}</td>
                      <td className={styles.tableBodyTd}>{caseItem.claimNumber}</td>
                      <td className={styles.tableBodyTd}>{caseItem.aaaStatus}</td>
                      <td className={styles.tableBodyTd}>${Number(caseItem.amountInDispute??0).toFixed(2)}</td>
                      <td className={styles.tableBodyTd}>${Number(caseItem.liability?? 0).toFixed(2)}</td>
                      <td className={styles.tableBodyTd}>
                        {caseItem.assignedUsers && caseItem.assignedUsers.length > 0
                          ? caseItem.assignedUsers.map(au => `${au.firstname} ${au.lastname} (${au.roleInCase})`).join(', ')
                          : 'N/A'}
                      </td>
                      <td className={styles.tableBodyTd}>
                        {(user?.role === 'Admin' || user?.role === 'Manager') && (
                          <button onClick={() => handleAssignClick(caseItem.id)} className={styles.assignButton}>
                            <UserPlusIcon className="h-4 w-4 inline mr-1" />Assign
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && !error && cases.length === 0 && (
            <p className={styles.statusMessage}>No cases found.</p>
          )}

          {/* Pagination Controls */}
          {!loading && !error && totalCases > casesPerPage && (
            <div className={styles.paginationContainer}>
              <span className={styles.paginationInfo}>Showing {((currentPage - 1) * casesPerPage) + 1} - {Math.min(currentPage * casesPerPage, totalCases)} of {totalCases}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1 || loading}
                className={styles.paginationButton}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`${styles.paginationButton} ${currentPage === page ? styles.active : ''}`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages || loading}
                className={styles.paginationButton}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Assign Case Modal */}
      {showAssignModal && selectedCaseToAssign && (
        <AssignCaseModal
          isOpen={showAssignModal}
          onClose={() => setShowAssignModal(false)}
          onAssignmentComplete={handleAssignmentComplete}
          caseId={selectedCaseToAssign}
        />
      )}
    </div>
  );
};

export default AAACasesPage;