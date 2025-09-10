// DocMatic/frontend/src/pages/CalendarPage.tsx
import React, { useState, useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/solid';
import { PlusIcon, DocumentTextIcon, CalendarDaysIcon, ChatBubbleBottomCenterTextIcon, TrophyIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext.tsx';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api.ts';
import Header from '../components/common/Header.tsx';
import AddEventModal from '../components/dashboard/AddEventModal.tsx';
import styles from './CalendarPage.module.css';

interface CalendarEvent {
  id: number;
  title: string;
  description?: string;
  eventDate: string; // ISO string
  caseId: number;
  caseNumber?: string; // Optional, if joined from backend
  claimNumber?: string; // Optional, if joined from backend
}

const CalendarPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddEventModal, setShowAddEventModal] = useState<boolean>(false);

  // Initialize selectedDate from URL query param on first load
  useEffect(() => {
    const dateParam = searchParams.get('selectedDate');
    if (dateParam) {
      const parsedDate = new Date(dateParam);
      if (!isNaN(parsedDate.getTime())) {
        setSelectedDate(parsedDate);
        setCurrentMonth(parsedDate);
      }
    } else {
      setSelectedDate(new Date()); // Default to today if no param
    }
  }, [searchParams]);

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
    setSelectedDate(clickedDate);
    // Update URL param
    setSearchParams({ selectedDate: clickedDate.toISOString().split('T')[0] });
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
      const dayEvents = events.filter(event => new Date(event.eventDate).toDateString() === date.toDateString());
      const isToday = date.toDateString() === new Date().toDateString();
      const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();

      days.push(
        <div
          key={i}
          className={`${styles.dayCell} ${isToday ? styles.todayCell : ''} ${isSelected ? styles.selectedCell : ''}`}
          onClick={() => handleDayClick(i)}
        >
          <span className={styles.dayNumber}>{i}</span>
          {dayEvents.slice(0, 2).map(event => ( // Show max 2 events
            <span key={event.id} className={styles.eventTitle}>{event.title}</span>
          ))}
          {dayEvents.length > 2 && (
            <span className={styles.moreEventsIndicator}>+{dayEvents.length - 2} more</span>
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

  const handleTodayClick = () => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
    setSearchParams({ selectedDate: today.toISOString().split('T')[0] });
  };

  const handleEventAdded = () => {
    setShowAddEventModal(false);
    fetchEvents(); // Refresh events
  };

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

  const selectedDayEvents = selectedDate
    ? events.filter(event => new Date(event.eventDate).toDateString() === selectedDate.toDateString())
    : [];

  const getEventIcon = (title: string): React.ElementType => {
    if (title.toLowerCase().includes('response due')) return DocumentTextIcon;
    if (title.toLowerCase().includes('hearing')) return CalendarDaysIcon;
    if (title.toLowerCase().includes('feedback')) return ChatBubbleBottomCenterTextIcon;
    if (title.toLowerCase().includes('award')) return TrophyIcon;
    return PlusIcon;
  };

  return (
    <div className={styles.pageContainer}>
      <Header />
      <main className={styles.mainContent}>
        <div className={styles.calendarHeader}>
          <h1 className={styles.calendarTitle}>Calendar</h1>
          <div className={styles.headerActions}>
            <button onClick={handleTodayClick} className={styles.headerBtn}>Today</button>
            <button onClick={() => setShowAddEventModal(true)} className={styles.addEventBtn}>
              <PlusIcon className="h-5 w-5 inline mr-2" />Add Event
            </button>
          </div>
        </div>

        <div className={styles.calendarGridContainer}>
          <div className={styles.mainCalendar}>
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
          </div>

          {/* Today's Agenda Sidebar */}
          <div className={styles.agendaSidebar}>
            <div className={styles.agendaHeader}>
              <h2 className={styles.agendaTitle}>Today's Agenda</h2>
              <span className={styles.agendaDate}>
                {selectedDate ? selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Select a day'}
              </span>
            </div>
            <div className={styles.agendaEventList}>
              {selectedDayEvents.length > 0 ? (
                selectedDayEvents.map(event => {
                  const EventIcon = getEventIcon(event.title);
                  return (
                    <div key={event.id} className={styles.agendaEventCard}>
                      <EventIcon className={styles.agendaEventIcon} />
                      <div className={styles.agendaEventDetails}>
                        <p className={styles.agendaEventTitle}>{event.title}</p>
                        <p className={styles.agendaEventTime}>
                          {new Date(event.eventDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                          {event.caseNumber && ` - Case: ${event.caseNumber}`}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className={styles.statusMessage}>No events for this day.</p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Add Event Modal */}
      <AddEventModal
        isOpen={showAddEventModal}
        onClose={() => setShowAddEventModal(false)}
        onEventAdded={handleEventAdded}
      />
    </div>
  );
};

export default CalendarPage;