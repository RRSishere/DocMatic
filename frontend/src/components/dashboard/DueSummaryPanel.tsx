// DocMatic/frontend/src/components/dashboard/DueSummaryPanel.tsx
import React, { useEffect, useState } from 'react';
import api from '../../services/api.ts';
import {
  DocumentMagnifyingGlassIcon,
  CalendarDaysIcon,
  DocumentArrowUpIcon
} from '@heroicons/react/24/outline';
import styles from './DueSummaryPanel.module.css'; // Import CSS Module

interface DueSummaryData {
  carrierResponseDue: number;
  hearingsUpcoming: number;
  dpInReview: number;
  dpUploaded: number;
}

const DueSummaryPanel: React.FC = () => {
  const [summaryData, setSummaryData] = useState<DueSummaryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummaries = async () => {
      try {
        setLoading(true);
        setError(null);
        // This API now fetches both Due and Defense summary KPIs
        const response = await api.get('/reports/due-summary-kpis');
        setSummaryData(response.data as DueSummaryData);
      } catch (err: any) {
        console.error("Failed to fetch due/defense summary:", err.response?.data || err.message);
        setError(err.response?.data?.message || 'Failed to load summaries.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummaries();
  }, []);

  if (loading) return <div className={styles.statusMessage}>Loading Summaries...</div>;
  if (error) return <div className={`${styles.statusMessage} ${styles.errorMessage}`}>Error: {error}</div>;
  if (!summaryData) return <div className={styles.statusMessage}>No summary data.</div>;

  return (
    <div className={styles.panel}>
      {/* Due Summary Section */}
      <div className={styles.panelHeader}>
        <h2 className={styles.panelTitle}>Due Summary</h2>
        <div className={styles.headerButtons}>
          <button className={styles.headerBtn}>Today</button>
          <button className={styles.headerBtn}>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          </button>
        </div>
      </div>
      <div className={styles.kpiGrid}>
        <div className={`${styles.kpiCard} ${styles.bgBlue50}`}>
          <div>
            <p className={styles.kpiTitle}>Carrier Response</p>
            <p className={styles.kpiCount}>{summaryData.carrierResponseDue.toLocaleString()}</p>
          </div>
          <DocumentMagnifyingGlassIcon className={`${styles.kpiIcon} ${styles.iconBlue500}`} />
        </div>
        <div className={`${styles.kpiCard} ${styles.bgPurple50}`}>
          <div>
            <p className={styles.kpiTitle}>Hearings</p>
            <p className={styles.kpiCount}>{summaryData.hearingsUpcoming.toLocaleString()}</p>
          </div>
          <CalendarDaysIcon className={`${styles.kpiIcon} ${styles.iconPurple500}`} />
        </div>
      </div>

      {/* Defense Summary Section */}
      <h2 className={`${styles.panelTitle} ${styles.sectionSeparator}`}>Defense Summary</h2>
      <div className={styles.kpiGrid}>
        <div className={`${styles.kpiCard} ${styles.bgGreen50}`}>
          <div>
            <p className={styles.kpiTitle}>DP in Review</p>
            <p className={styles.kpiCount}>{summaryData.dpInReview.toLocaleString()}</p>
          </div>
          <DocumentMagnifyingGlassIcon className={`${styles.kpiIcon} ${styles.iconGreen500}`} />
        </div>
        <div className={`${styles.kpiCard} ${styles.bgIndigo50}`}>
          <div>
            <p className={styles.kpiTitle}>DP Uploaded</p>
            <p className={styles.kpiCount}>{summaryData.dpUploaded.toLocaleString()}</p>
          </div>
          <DocumentArrowUpIcon className={`${styles.kpiIcon} ${styles.iconIndigo500}`} />
        </div>
      </div>
    </div>
  );
};

export default DueSummaryPanel;