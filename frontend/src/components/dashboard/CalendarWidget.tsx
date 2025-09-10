// DocMatic/frontend/src/components/dashboard/CalendarWidget.tsx
import React, { useState, useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '@heroicons/react/24/solid';
import api from '../../services/api.ts';
import styles from './CalendarWidget.module.css';
import AddEventModal from './AddEventModal.tsx';
import { useNavigate } from 'react-router-dom';

interface CalendarEvent {
  id: number;
  title: string;
  eventDate: string; // ISO string
}

const CalendarWidget: React.FC = () => {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddEventModal, setShowAddEventModal] = useState<boolean>(false);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
      const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

      const response = await api.get('/calendar/events', {
        params: {
          startDate: startOfMonth.toISOString().split('T')[0],
          endDate: endOfMonth.toISOString().split('T')[0],
        },
      });
      setEvents(response.data as CalendarEvent[]);
    } catch (err: any) {
      console.error("Failed to fetch calendar events:", err.response?.data || err.message);
      setError(err.response?.data?.message || 'Failed to load calendar events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentMonth]);

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay(); // 0 for Sunday, 1 for Monday (adjusted for MON-SUN)

  const handleDayClick = (day: number) => {
    const clickedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    navigate(`/calendar?selectedDate=${clickedDate.toISOString().split('T')[0]}`); // Navigate to full calendar page
  };

  const renderDays = () => {
    const days: JSX.Element[] = [];
    const numDays = daysInMonth(currentMonth);
    const firstDay = firstDayOfMonth(currentMonth); // 0-6 (Sun-Sat)

    // Adjust firstDay to start from Monday (0 for Monday, 6 for Sunday)
    const adjustedFirstDay = (firstDay === 0) ? 6 : firstDay - 1; // If Sunday (0), make it 6 (last day of week)

    // Fill leading empty days
    for (let i = 0; i < adjustedFirstDay; i++) {
      days.push(<div key={`empty-${i}`} className={`${styles.dayCell} ${styles.emptyDayCell}`}></div>);
    }

    // Fill actual days
    for (let i = 1; i <= numDays; i++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), i);
      const hasEvent = events.some(event => new Date(event.eventDate).toDateString() === date.toDateString());
      const isToday = date.toDateString() === new Date().toDateString();

      days.push(
        <div
          key={i}
          className={`${styles.dayCell} ${isToday ? styles.todayCell : ''}`}
          onClick={() => handleDayClick(i)}
        >
          {i}
          {hasEvent && (
            <span className={styles.eventDot}></span>
          )}
        </div>
      );
    }
    return days;
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleViewUpcomingClick = () => {
    navigate('/calendar'); // Navigate to the full calendar page
  };

  const handleEventAdded = () => {
    setShowAddEventModal(false);
    fetchEvents(); // Refresh events for current month
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]; // Changed to MON-SUN

  return (
    <div className={styles.widget}>
      <div className={styles.widgetHeader}>
        <h2 className={styles.widgetTitle}>Calendar</h2>
        <button onClick={handleViewUpcomingClick} className={styles.viewUpcomingLink}>View Upcoming</button>
      </div>

      {/* Month Navigation */}
      <div className={styles.monthNav}>
        <button onClick={goToPreviousMonth} className={styles.navButton}>
          <ChevronLeftIcon className={styles.navIcon} />
        </button>
        <span className={styles.monthYearText}>
          {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
        </span>
        <button onClick={goToNextMonth} className={styles.navButton}>
          <ChevronRightIcon className={styles.navIcon} />
        </button>
      </div>

      {/* Days of Week Header */}
      <div className={styles.daysOfWeekHeader}>
        {dayNames.map(day => <div key={day}>{day}</div>)}
      </div>

      {/* Calendar Grid */}
      <div className={styles.calendarGrid}>
        {loading && <div className={styles.statusMessage}>Loading events...</div>}
        {error && <div className={`${styles.statusMessage} ${styles.errorMessage}`}>Error: {error}</div>}
        {!loading && !error && renderDays()}
      </div>

      {/* Add Event Button */}
      <button onClick={() => setShowAddEventModal(true)} className={`${styles.addEventBtn}`}>
        <PlusIcon className="h-5 w-5 inline mr-2" />+ Add Event
      </button>

      {/* Add Event Modal */}
      <AddEventModal
        isOpen={showAddEventModal}
        onClose={() => setShowAddEventModal(false)}
        onEventAdded={handleEventAdded}
      />
    </div>
  );
};

export default CalendarWidget;