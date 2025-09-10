// DocMatic/frontend/src/components/dashboard/CaseSummaryPanel.tsx
import React, { useEffect, useState } from 'react';
import CaseSummaryCard from './CaseSummaryCard.tsx';
import api from '../../services/api.ts';
import {
  DocumentTextIcon, // Filing
  HandRaisedIcon, // Conciliation
  ScaleIcon, // Arbitration
  BuildingOfficeIcon, // Master Arbitration
  CheckCircleIcon, // Closed
} from '@heroicons/react/24/outline';
import styles from './CaseSummaryPanel.module.css'; // Import CSS Module
// Import specific color classes from CaseSummaryCard.module.css if not using dynamic string
import cardStyles from './CaseSummaryCard.module.css'; // For specific color classes

interface KpiMetric {
  count: number;
  percentageChange: number | null;
}

interface CaseSummaryData {
  totalCases: number;
  filing: KpiMetric;
  conciliation: KpiMetric;
  arbitration: KpiMetric;
  masterArbitration: KpiMetric;
  closed: KpiMetric;
}

const CaseSummaryPanel: React.FC = () => {
  const [summaryData, setSummaryData] = useState<CaseSummaryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await api.get('/reports/case-summary-kpis', { params: { period: 'month' } });
        setSummaryData(response.data as CaseSummaryData);
      } catch (err: any) {
        console.error("Failed to fetch case summary:", err.response?.data || err.message);
        setError(err.response?.data?.message || 'Failed to load case summary.');
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) return <div className={`${styles.statusMessage}`}>Loading Case Summary...</div>;
  if (error) return <div className={`${styles.statusMessage} ${styles.errorMessage}`}>Error: {error}</div>;
  if (!summaryData) return <div className={`${styles.statusMessage}`}>No summary data available.</div>;

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelHeader}>Case Summary: {summaryData.totalCases.toLocaleString()}</h2>
      <div className={styles.cardsGrid}>
        <CaseSummaryCard
          title="Filing"
          count={summaryData.filing.count}
          percentageChange={summaryData.filing.percentageChange}
          timePeriod="From Last Month"
          icon={DocumentTextIcon}
          colorClass={cardStyles.textPurple500} // Use imported style
          bgColorClass={cardStyles.bgPurple100} // Use imported style
        />
        <CaseSummaryCard
          title="Conciliation"
          count={summaryData.conciliation.count}
          percentageChange={summaryData.conciliation.percentageChange}
          timePeriod="From Last Month"
          icon={HandRaisedIcon}
          colorClass={cardStyles.textGreen500}
          bgColorClass={cardStyles.bgGreen100}
        />
        <CaseSummaryCard
          title="Arbitration"
          count={summaryData.arbitration.count}
          percentageChange={summaryData.arbitration.percentageChange}
          timePeriod="From Last Month"
          icon={ScaleIcon}
          colorClass={cardStyles.textRed500}
          bgColorClass={cardStyles.bgRed100}
        />
       
        <CaseSummaryCard
          title="Closed"
          count={summaryData.closed.count}
          percentageChange={summaryData.closed.percentageChange}
          timePeriod="Past 6 Months"
          icon={CheckCircleIcon}
          colorClass={cardStyles.textTeal500}
          bgColorClass={cardStyles.bgTeal100}
        />
      </div>
    </div>
  );
};

export default CaseSummaryPanel;