import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Loading from '../../component/Loading/Loading.component';
import SwalToast from '../../component/SwalToast/SwalToast.js';
import logo from '../../asset/gif/logo.svg';

function MainBoardAllSchedule() {
  const navigate = useNavigate();
  const swalToast = new SwalToast();
  const [isLoading, setIsLoading] = useState(true);
  const [schedules, setSchedules] = useState([]);
  const [business, setBusiness] = useState(null);
  const [currentTime, setCurrentTime] = useState('');
  const [error, setError] = useState(null);

  const businessId = '6a604405490bd06adeb67936';

  useEffect(() => {
    if (businessId) {
      fetchUpcomingSchedules();
    }
    
    // Update current time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleString());
    }, 1000);

    // Auto-refresh schedules every 10 seconds
    const refreshInterval = setInterval(() => {
      if (businessId) {
        fetchUpcomingSchedules();
      }
    }, 10000); // ✅ 10 seconds refresh

    return () => {
      clearInterval(timeInterval);
      clearInterval(refreshInterval);
    };
  }, [businessId]);

  const fetchUpcomingSchedules = async () => {
    setIsLoading(false);
    setError(null);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_HOST}/api/admin/schedule-upcoming-all/${businessId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();

      if (result?.success) {
        console.log(result);
        setSchedules(result.data || []);
        setBusiness(result.business);
        setCurrentTime(new Date().toLocaleString());
      } else {
        setError(result?.message || 'Failed to load schedules!');
        swalToast.toastError(result?.message || 'Failed to load schedules!', 3000);
      }
    } catch (error) {
      console.error('❌ Error fetching schedules:', error);
      setError('Failed to load schedules!');
      swalToast.toastError('Failed to load schedules!', 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDateTime = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };






// ✅ Calculate countdown with conditional seconds display
const getCountdown = (eventDate) => {
  if (!eventDate) return 'N/A';
  const now = new Date();
  const target = new Date(eventDate);
  const diffMs = target - now;
  
  if (diffMs <= 0) return '✦';
  
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const diffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);
  
  // If more than 10 minutes (600 seconds), show without seconds
  if (diffMs > 10 * 60 * 1000) {
    if (diffDays > 0) {
      return `${diffDays}d ${diffHours}h ${diffMinutes}m`;
    } else if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    } else {
      return `${diffMinutes}m`;
    }
  } 
  // If 10 minutes or less, show seconds
  else {
    if (diffDays > 0) {
      return `${diffDays}d ${diffHours}h ${diffMinutes}m ${diffSeconds}s`;
    } else if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m ${diffSeconds}s`;
    } else {
      return `${diffMinutes}m ${diffSeconds}s`;
    }
  }
};




  const getStatusColor = (days) => {
    if (days === 0) return '#4CAF50';
    if (days <= 3) return '#FF9800';
    return '#2196F3';
  };

  const getStatusLabel = (days) => {
    if (days === 0) return 'TODAY';
    if (days === 1) return 'TOMORROW';
    if (days <= 3) return 'SOON';
    return 'UPCOMING';
  };

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#f5f0eb',
      }}>
        <Loading is_loading={true} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: '#f5f0eb',
        padding: '20px',
      }}>
        <div style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '40px',
          textAlign: 'center',
          maxWidth: '500px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        }}>
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🚫</div>
          <h2 style={{ color: '#5D4037', marginBottom: '8px', fontFamily: "'Times New Roman', serif" }}>Unable to Load Schedules</h2>
          <p style={{ color: '#8D7A6B', marginBottom: '20px', fontFamily: "'Times New Roman', serif" }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 30px',
              background: 'linear-gradient(135deg, #CC4400, #E85D04)',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
            }}
          >
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  // ✅ Get logo - business logo if available, otherwise default
  const getLogo = () => {
    if (business?.logo) {
      return business.logo;
    }
    return logo;
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f0eb',
      padding: '20px',
      fontFamily: "'Times New Roman', serif",
    }}>
      {/* Header - Light Airport Style */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff, #f0e8e0)',
        border: '2px solid #E85D04',
        borderRadius: '8px',
        padding: '20px 30px',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <img 
            src={getLogo()} 
            alt={business?.name || 'Live Board KH'} 
            style={{ 
              height: '50px',
              width: 'auto',
              objectFit: 'contain',
              borderRadius: business?.logo ? '8px' : '0',
            }} 
          />
          <div>
            <h1 style={{
              color: '#5D4037',
              fontSize: '32px',
              fontWeight: '700',
              margin: 0,
              fontFamily: "'Times New Roman', serif",
              letterSpacing: '4px',
              textTransform: 'uppercase',
            }}>
              {business?.name || 'Live Board KH'} Schedule Board
            </h1>
            <div style={{
              color: '#8D7A6B',
              fontSize: '14px',
              marginTop: '2px',
              fontFamily: "'Times New Roman', serif",
              letterSpacing: '2px',
            }}>
              • {schedules.length} Upcoming
            </div>
          </div>
        </div>
        <div style={{
          color: '#5D4037',
          fontSize: '28px',
          textAlign: 'right',
          fontFamily: "'Times New Roman', serif",
          letterSpacing: '2px',
        }}>
          <div style={{ fontWeight: 'bold' }}>{currentTime}</div>
          <div style={{ fontSize: '14px', color: '#8D7A6B', fontWeight: 'normal' }}>
            LOCAL TIME
          </div>
        </div>
      </div>

      {/* Flight Board / Schedule Table - Light */}
      <div style={{
        background: '#ffffff',
        border: '2px solid #e8e0d8',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
      }}>
        <div style={{
          overflowX: 'auto',
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: "'Times New Roman', serif",
            fontSize: '16px',
          }}>
            <thead>
              <tr style={{
                background: '#f8f4f0',
                borderBottom: '3px solid #E85D04',
              }}>
                <th style={{
                  padding: '16px 20px',
                  textAlign: 'left',
                  color: '#5D4037',
                  fontSize: '14px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                }}>Status</th>
                <th style={{
                  padding: '16px 20px',
                  textAlign: 'left',
                  color: '#5D4037',
                  fontSize: '14px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                }}>Schedule</th>
                <th style={{
                  padding: '16px 20px',
                  textAlign: 'left',
                  color: '#5D4037',
                  fontSize: '14px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                }}>Upcoming Date</th>
                <th style={{
                  padding: '16px 20px',
                  textAlign: 'center',
                  color: '#5D4037',
                  fontSize: '14px',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                }}>Countdown</th>
              </tr>
            </thead>
            <tbody>
              {schedules.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{
                    padding: '80px 20px',
                    textAlign: 'center',
                    color: '#8D7A6B',
                    fontFamily: "'Times New Roman', serif",
                  }}>
                    <div style={{ fontSize: '64px', marginBottom: '16px' }}>📭</div>
                    <div style={{ fontSize: '24px', color: '#5D4037' }}>No upcoming schedules</div>
                    <div style={{ fontSize: '16px', color: '#8D7A6B', marginTop: '8px' }}>
                      No scheduled
                    </div>
                  </td>
                </tr>
              ) : (
                schedules.map((schedule, index) => {
                  const days = schedule.days_until_event || 0;
                  const statusColor = getStatusColor(days);
                  const statusLabel = getStatusLabel(days);
                  const hasTodos = schedule.todos && schedule.todos.length > 0;
                  const countdown = getCountdown(schedule.event_date);

                  return (
                    <React.Fragment key={schedule._id || index}>
                      {/* Main Row */}
                      <tr style={{
                        borderBottom: hasTodos ? 'none' : '1px solid #f0ece8',
                        transition: 'background 0.2s',
                        cursor: 'pointer',
                        background: index % 2 === 0 ? '#ffffff' : '#faf7f5',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#fff3ed';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = index % 2 === 0 ? '#ffffff' : '#faf7f5';
                      }}
                      onClick={() => {
                        window.open(`/public/${schedule.public_url}`, '_blank');
                      }}
                      >
                        <td style={{ padding: '14px 20px' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '4px 16px',
                            borderRadius: '4px',
                          
                            fontWeight: '700',
                            letterSpacing: '1px',
                            background: `${statusColor}15`,
                            color: statusColor,
                            border: `1px solid ${statusColor}30`,
                          }}>
                            <span style={{
                              width: '8px',
                              height: '8px',
                              borderRadius: '50%',
                              background: statusColor,
                              display: 'inline-block',
                              animation: days === 0 ? 'pulse 1.5s ease-in-out infinite' : 'none',
                            }} />
                            {statusLabel}
                          </span>
                        </td>
                        <td style={{ padding: '14px 20px' }}>
                          <div style={{ 
                            fontWeight: '700', 
                            color: '#5D4037',
                            fontSize: '18px',
                            letterSpacing: '1px',
                            fontFamily: "'Times New Roman', serif",
                          }}>
                            {schedule.name}
                          </div>
                          <div style={{                      
                            color: '#8D7A6B',
                            maxWidth: '250px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontFamily: "'Times New Roman', serif",
                          }}>
                            {schedule.description || 'No description'}
                          </div>
                        </td>
                        <td style={{ padding: '14px 20px' }}>
                          <div style={{ 
                            fontWeight: '500', 
                            color: '#5D4037',
                        
                            fontFamily: "'Times New Roman', serif",
                          }}>
                            {formatDateTime(schedule.event_date)}
                          </div>
                        </td>
                        <td style={{
                          padding: '14px 20px',
                          textAlign: 'center',
                          fontWeight: 'bold',
                          fontSize: '28px',
                          color: statusColor,
                          fontFamily: "'Times New Roman', serif",
                        }}>
                          {countdown}
                        </td>
                      </tr>

                      {/* Tasks Row - Below the schedule */}
                      {hasTodos && (
                        <tr>
                          <td colSpan="4" style={{
                            padding: '4px 20px 14px 20px',
                            background: index % 2 === 0 ? '#ffffff' : '#faf7f5',
                            borderBottom: '1px solid #f0ece8',
                          }}>
                            <div style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px',
                              paddingLeft: '10px',
                              borderLeft: '3px solid #E85D04',
                            }}>
                              {schedule.todos.map((todo, idx) => (
                                <div key={idx} style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  color: todo.is_completed ? '#4CAF50' : '#5D4037',
                               
                                  fontFamily: "'Times New Roman', serif",
                                }}>
                                  <span>{todo.is_completed ? '✅' : '⬜'}</span>
                                  <span style={{ 
                                    textDecoration: todo.is_completed ? 'line-through' : 'none',
                                    opacity: todo.is_completed ? 0.6 : 1,
                                  }}>
                                    {todo.name}
                                  </span>
                                  {todo.value && (
                                    <span style={{ color: '#8D7A6B' }}>— {todo.value}</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer - Light */}
        <div style={{
          padding: '14px 24px',
          background: '#faf7f5',
          borderTop: '2px solid #e8e0d8',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '13px',
          color: '#8D7A6B',
          fontFamily: "'Times New Roman', serif",
          letterSpacing: '1px',
        }}>
          <div>
            {schedules.length} SCHEDULED
          </div>
          {/* <div>
            🕐 UPDATED: {currentTime}
          </div> */}
          <div>
            <span style={{ marginRight: '16px' }}>
              <span style={{ color: '#4CAF50' }}>●</span> TODAY
            </span>
            <span style={{ marginRight: '16px' }}>
              <span style={{ color: '#FF9800' }}>●</span> SOON
            </span>
            <span>
              <span style={{ color: '#2196F3' }}>●</span> UPCOMING
            </span>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.3; transform: scale(0.8); }
          }
        `}
      </style>
    </div>
  );
}

export default MainBoardAllSchedule;