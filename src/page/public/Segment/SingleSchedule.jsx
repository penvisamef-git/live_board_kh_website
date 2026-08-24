import React, { useEffect, useState, useRef } from 'react';
import Loading from '../../../component/Loading/Loading.component';
import logo from '../../../asset/gif/logo.svg';
import SwalToast from '../../../component/SwalToast/SwalToast';

function SingleSchedule({ biz_slug, url_type, base_url, full_url }) {
  const swalToast = new SwalToast();
  const [isLoading, setIsLoading] = useState(true);
  const [schedule, setSchedule] = useState(null);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState('');
  const isFirstLoad = useRef(true);

  useEffect(() => {
    if (biz_slug && url_type && base_url) {
      fetchScheduleData(true);
    }

    const timeInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleString());
    }, 1000);

    const refreshInterval = setInterval(() => {
      if (biz_slug && url_type && base_url) {
        fetchScheduleData(false);
      }
    }, 10000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(refreshInterval);
    };
  }, [biz_slug, url_type, base_url]);

  const fetchScheduleData = async (showLoading = true) => {
    if (showLoading) {
      setIsLoading(true);
    }
    setError(null);
    
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_HOST}/api/admin/schedule/public/${full_url}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      const result = await response.json();

      if (result?.success) {
        console.log('✅ Schedule data:', result);
        setSchedule(result.data);
        setCurrentTime(new Date().toLocaleString());
      } else {
        setError(result?.message || 'Failed to load schedule!');
     //   swalToast.toastError(result?.message || 'Failed to load schedule!', 3000);
      }//
    } catch (error) {
      console.error('❌ Error fetching schedule:', error);
      setError('Failed to load schedule!');
   //   swalToast.toastError('Failed to load schedule!', 3000);
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
      isFirstLoad.current = false;
    }
  };

  const formatDateTime = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // ✅ Check if schedule is actually expired based on event_date
  const isActuallyExpired = () => {
    if (!schedule?.event_date) return true;
    const now = new Date();
    const eventDate = new Date(schedule.event_date);
    return eventDate <= now;
  };

  // ✅ Check if schedule is active based on status flag
  const isScheduleActive = () => {
    return schedule?.status === true;
  };

  const getCountdown = (eventDate) => {
    if (!eventDate) return 'N/A';
    const now = new Date();
    const target = new Date(eventDate);
    const diffMs = target - now;
    
    if (diffMs <= 0) return '✦ Finished';
    
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const diffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    
    if (diffMs > 10 * 60 * 1000) {
      if (diffDays > 0) {
        return `${diffDays}d ${diffHours}h ${diffMinutes}m`;
      } else if (diffHours > 0) {
        return `${diffHours}h ${diffMinutes}m`;
      } else {
        return `${diffMinutes}m`;
      }
    } else {
      if (diffDays > 0) {
        return `${diffDays}d ${diffHours}h ${diffMinutes}m ${diffSeconds}s`;
      } else if (diffHours > 0) {
        return `${diffHours}h ${diffMinutes}m ${diffSeconds}s`;
      } else {
        return `${diffMinutes}m ${diffSeconds}s`;
      }
    }
  };

  const getStatusColor = () => {
    // If schedule is not active or expired, show red
    if (!isScheduleActive() || isActuallyExpired()) {
      return '#e74c3c';
    }
    
    const now = new Date();
    const eventDate = new Date(schedule?.event_date);
    const diffMs = eventDate - now;
    
    if (diffMs <= 0) return '#e74c3c';
    if (diffMs <= 3 * 24 * 60 * 60 * 1000) return '#FF9800';
    return '#4CAF50';
  };

  const getStatusLabel = () => {
    // If schedule is not active, show INACTIVE
    if (!isScheduleActive()) {
      return 'INACTIVE';
    }
    
    // If expired based on event_date
    if (isActuallyExpired()) {
      return 'EXPIRED';
    }
    
    const now = new Date();
    const eventDate = new Date(schedule?.event_date);
    const diffMs = eventDate - now;
    
    if (diffMs <= 0) return 'FINISHED';
    if (diffMs <= 24 * 60 * 60 * 1000) return 'TODAY';
    if (diffMs <= 3 * 24 * 60 * 60 * 1000) return 'SOON';
    return 'UPCOMING';
  };

  const getLogo = () => {
    if (schedule?.business_id?.logo) {
      return schedule.business_id.logo;
    }
    return logo;
  };

  // ✅ Check if should show expired view
  const shouldShowExpired = () => {
    // If schedule is inactive OR expired based on event_date
    return !isScheduleActive() || isActuallyExpired();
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

  if (error || !schedule) {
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
          <h2 style={{ color: '#5D4037', marginBottom: '8px', fontFamily: "'Times New Roman', serif" }}>
            Schedule Not Found
          </h2>
          <p style={{ color: '#8D7A6B', marginBottom: '20px', fontFamily: "'Times New Roman', serif" }}>
            {error || 'The schedule you are looking for does not exist or has been removed.'}
          </p>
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

  const statusColor = getStatusColor();
  const statusLabel = getStatusLabel();
  const countdown = getCountdown(schedule.event_date);
  const showExpired = shouldShowExpired();

  // ✅ If expired or inactive, show expired message
  if (showExpired) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f5f0eb',
        padding: '20px',
        fontFamily: "'Times New Roman', serif",
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <div style={{
          maxWidth: '600px',
          width: '100%',
          background: '#ffffff',
          border: '2px solid #e8e0d8',
          borderRadius: '8px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          overflow: 'hidden',
          textAlign: 'center',
          padding: '40px',
        }}>
          <div style={{
            fontSize: '64px',
            marginBottom: '16px',
          }}>
            ⏰
          </div>
          <h2 style={{
            color: '#e74c3c',
            fontSize: '28px',
            fontWeight: '700',
            fontFamily: "'Times New Roman', serif",
            marginBottom: '8px',
          }}>
            {!isScheduleActive() ? 'Schedule Inactive' : 'Schedule Expired'}
          </h2>
          <p style={{
            color: '#8D7A6B',
            fontSize: '16px',
            fontFamily: "'Times New Roman', serif",
            marginBottom: '16px',
          }}>
            {!isScheduleActive() 
              ? 'This schedule is currently inactive and not available for viewing.'
              : schedule?.expired_message || 'This schedule is no longer available for viewing.'
            }
          </p>
          {schedule?.expired_date && (
            <p style={{
              color: '#8D7A6B',
              fontSize: '14px',
              fontFamily: "'Times New Roman', serif",
            }}>
              Expired on: {formatDateTime(schedule.expired_date)}
            </p>
          )}
          <div style={{
            marginTop: '20px',
            padding: '12px 20px',
            background: '#faf7f5',
            borderRadius: '4px',
            display: 'inline-block',
          }}>
            <span style={{ color: '#5D4037', fontSize: '14px' }}>
              {schedule?.business_id?.name} • {schedule?.name}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ✅ Show active schedule
  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f0eb',
      padding: '20px',
      fontFamily: "'Times New Roman', serif",
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    }}>
      <div style={{
        maxWidth: '900px',
        width: '100%',
        background: '#ffffff',
        border: '2px solid #e8e0d8',
        borderRadius: '8px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #ffffff, #f0e8e0)',
          borderBottom: '3px solid #E85D04',
          padding: '20px 30px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <img 
              src={getLogo()} 
              alt={schedule?.business_id?.name || 'Business'} 
              style={{ 
                height: '50px',
                width: 'auto',
                objectFit: 'contain',
                borderRadius: '8px',
              }} 
            />
            <div>
              <h1 style={{
                color: '#5D4037',
                fontSize: '28px',
                fontWeight: '700',
                margin: 0,
                fontFamily: "'Times New Roman', serif",
                letterSpacing: '2px',
              }}>
                {schedule?.business_id?.name || 'Schedule'}
              </h1>
              <div style={{
                color: '#8D7A6B',
                fontFamily: "'Times New Roman', serif",
                letterSpacing: '1px',
              }}>
                Single Schedule • {schedule?.name}
              </div>
            </div>
          </div>
          <div style={{
            color: '#5D4037',
            fontSize: '24px',
            textAlign: 'right',
            fontFamily: "'Times New Roman', serif",
          }}>
            <div style={{ fontWeight: 'bold' }}>{currentTime}</div>
            <div style={{ fontSize: '12px', color: '#8D7A6B', fontWeight: 'normal' }}>
              LOCAL TIME
            </div>
          </div>
        </div>

        {/* Schedule Content */}
        <div style={{ padding: '30px' }}>
          {/* Status Badge */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px',
            flexWrap: 'wrap',
            gap: '12px',
          }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '6px 20px',
              borderRadius: '4px',
              fontWeight: '700',
              letterSpacing: '2px',
              fontSize: '14px',
              background: `${statusColor}15`,
              color: statusColor,
              border: `1px solid ${statusColor}30`,
            }}>
              <span style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: statusColor,
                display: 'inline-block',
                animation: statusLabel === 'TODAY' || statusLabel === 'SOON' ? 'pulse 1.5s ease-in-out infinite' : 'none',
              }} />
              {statusLabel}
            </span>
            
            {/* Countdown Display */}
            <div style={{
              fontSize: '32px',
              fontWeight: 'bold',
              color: statusColor,
              fontFamily: "'Times New Roman', serif",
            }}>
              {countdown}
            </div>
          </div>

          {/* Schedule Details */}
          <div style={{
            borderTop: '2px solid #f0ece8',
            paddingTop: '24px',
          }}>
            <h2 style={{
              color: '#5D4037',
              fontSize: '26px',
              marginBottom: '12px',
              fontFamily: "'Times New Roman', serif",
              letterSpacing: '1px',
            }}>
              {schedule.name}
            </h2>
            
            {schedule.description && (
              <p style={{
                color: '#5D4037',
                fontSize: '18px',
                marginBottom: '24px',
                fontFamily: "'Times New Roman', serif",
                opacity: 0.8,
              }}>
                {schedule.description}
              </p>
            )}

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '24px',
            }}>
              <div>
                <div style={{ color: '#8D7A6B', fontSize: '13px', fontWeight: '600', letterSpacing: '1px' }}>
                  EVENT DATE
                </div>
                <div style={{ color: '#5D4037', fontSize: '18px', fontWeight: '500' }}>
                  {formatDateTime(schedule.event_date)}
                </div>
              </div>
              <div>
                <div style={{ color: '#8D7A6B', fontSize: '13px', fontWeight: '600', letterSpacing: '1px' }}>
                  STATUS
                </div>
                <div style={{ 
                  color: statusColor, 
                  fontSize: '18px', 
                  fontWeight: '500',
                  textTransform: 'capitalize'
                }}>
                  {statusLabel}
                </div>
              </div>
            </div>

            {/* Todos */}
            {schedule.todos && schedule.todos.length > 0 && (
              <div style={{
                background: '#faf7f5',
                borderRadius: '8px',
                padding: '20px',
                marginTop: '12px',
              }}>
                <h4 style={{
                  color: '#5D4037',
                  marginBottom: '12px',
                  fontSize: '16px',
                  fontWeight: '700',
                  letterSpacing: '1px',
                  fontFamily: "'Times New Roman', serif",
                }}>
                  📋 Tasks
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {schedule.todos.map((todo, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '8px 12px',
                      background: '#ffffff',
                      borderRadius: '4px',
                      border: '1px solid #f0ece8',
                    }}>
                      <span>{todo.is_completed ? '✅' : '⬜'}</span>
                      <span style={{
                        color: '#5D4037',
                        textDecoration: todo.is_completed ? 'line-through' : 'none',
                        opacity: todo.is_completed ? 0.6 : 1,
                        fontFamily: "'Times New Roman', serif",
                      }}>
                        {todo.name}
                      </span>
                      {todo.value && (
                        <span style={{ color: '#8D7A6B' }}>— {todo.value}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 24px',
          background: '#faf7f5',
          borderTop: '2px solid #e8e0d8',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          color: '#8D7A6B',
          fontFamily: "'Times New Roman', serif",
          letterSpacing: '1px',
        }}>
          <div>
            {schedule.name}
          </div>
          <div>
            <span style={{ marginRight: '16px' }}>
              <span style={{ 
                color: statusColor,
                display: 'inline-block',
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                marginRight: '4px',
              }}>●</span> {statusLabel}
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

export default SingleSchedule;