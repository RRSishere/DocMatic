// DocMatic/frontend/src/components/dashboard/CaseSummaryCard.tsx
import React from 'react';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';
import styles from './CaseSummaryCard.module.css'; // Import CSS Module

interface CaseSummaryCardProps {
  title: string;
  count: number;
  percentageChange: number | null;
  timePeriod: string;
  icon: React.ElementType;
  colorClass: string; // e.g., 'text-green-500'
  bgColorClass: string; // e.g., 'bg-green-100'
}

const CaseSummaryCard: React.FC<CaseSummaryCardProps> = ({
  title,
  count,
  percentageChange,
  timePeriod,
  icon: Icon,
  colorClass,
  bgColorClass,
}) => {
  const isPositive = percentageChange !== null && percentageChange >= 0;
  const arrowIcon = isPositive ? ArrowUpIcon : ArrowDownIcon;
  const arrowColor = isPositive ? styles.textGreen500 : styles.textRed500; // Use module CSS for specific colors

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{title}</h3>
        <div className={`${styles.iconCircle} ${bgColorClass}`}> {/* bgColorClass is dynamic */}
          <Icon className={`${styles.cardIcon} ${colorClass}`} /> {/* colorClass is dynamic */}
        </div>
      </div>
      <div className={styles.cardContent}>
        <span className={styles.count}>{count.toLocaleString()}</span>
        {percentageChange !== null && (
          <div className={`${styles.percentageChange} ${arrowColor}`}> {/* arrowColor is dynamic */}
            {React.createElement(arrowIcon, { className: styles.arrowIcon })}
            {Math.abs(percentageChange).toFixed(1)}% <span className={styles.timePeriod}>{timePeriod}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseSummaryCard;