// DocMatic/frontend/src/components/dashboard/AllCasesTable.tsx
import React, { useEffect, useState } from 'react';
import api from '../../services/api.ts';
import { ChevronDownIcon } from '@heroicons/react/24/solid';
import styles from './AllCasesTable.module.css'; // Import CSS Module

// Define interfaces for the data
interface Case {
  id: number;
  caseNumber: string;
  claimNumber: string;
  insurer: { name: string }; // From Insurer model via join
  aaaStatus: string;
  examinerStatus: string;
  amountInDispute: number;
  liability: number;
  injuredParty: { name: string }; // From Claimant model via join
  applicantAttorneyName?: string; // Embedded field in cases table
  // Add assignedToUser if you implement joining CaseUser and User for display
  // assignedToUser?: { firstname: string, lastname: string };
}

interface AllCasesTableProps {
    isDashboardView?: boolean; 
}

const AllCasesTable: React.FC<AllCasesTableProps> = () => {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCases, setTotalCases] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const casesPerPage = 5; // As per screenshot, shows 5-6 rows

  useEffect(() => {
    const fetchCases = async () => {
      try {
        setLoading(true);
        setError(null);
        // Assuming your backend API for cases is /api/cases
        const response = await api.get('/cases', {
          params: {
            page: currentPage,
            limit: casesPerPage,
            // Add initial filters here if needed, e.g., status, assignedToUser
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
    fetchCases();
  }, [currentPage]); // Re-fetch when page changes

  const totalPages = Math.ceil(totalCases / casesPerPage);

  return (
    <div className={styles.tableContainer}>
      <div className={styles.tableHeader}>
        <h2 className={styles.tableTitle}>All Cases <span className={styles.totalCount}>({totalCases})</span></h2>
        <a href="/cases" className={styles.viewAllLink}>View All</a>
      </div>

      {loading && <p className="text-center py-8 text-gray-600">Loading cases...</p>}
      {error && <p className="text-center py-8 text-red-500">Error: {error}</p>}
      {!loading && !error && cases.length > 0 && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead className={styles.tableHead}>
              <tr>
                <th scope="col" className={styles.tableHeadTh}>Case No <ChevronDownIcon className={styles.tableHeadIcon} /></th>
                <th scope="col" className={styles.tableHeadTh}>Applicant Attorney</th>
                <th scope="col" className={styles.tableHeadTh}>Injured Party</th>
                <th scope="col" className={styles.tableHeadTh}>Insurer Claim No</th>
                <th scope="col" className={styles.tableHeadTh}>AAA Status</th>
                <th scope="col" className="py-3 px-6">Amount In Dispute</th>
                <th scope="col" className="py-3 px-6">Liability Available</th>
                <th scope="col" className="py-3 px-6">Assigned To</th>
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
                  <td className={styles.tableBodyTd}>${caseItem.amountInDispute?.toFixed(2)}</td>
                  <td className={styles.tableBodyTd}>${caseItem.liability?.toFixed(2)}</td>
                  <td className={styles.tableBodyTd}>
                    {/* To show assigned user, you would need to join CaseUser table and fetch assigned users */}
                    {/* For simplicity, if a case has an assigned team, you could display that */}
                    {'N/A'} {/* Placeholder, needs backend support for assigned users */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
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
  );
};

export default AllCasesTable;