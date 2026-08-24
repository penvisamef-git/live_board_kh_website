// src/page/public/Segment/BoardSchedule.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Loading from '../../../component/Loading/Loading.component';
import logo from '../../../asset/gif/logo.svg';
import SwalToast from '../../../component/SwalToast/SwalToast';

function BoardSchedule({ biz_slug, url_type, base_url, full_url }) {
  const navigate = useNavigate();
  const swalToast = new SwalToast();
  const [isLoading, setIsLoading] = useState(true);
  const [boardData, setBoardData] = useState(null);
  const [upcomingSchedules, setUpcomingSchedules] = useState([]);
  const [expiredSchedules, setExpiredSchedules] = useState([]);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    if (biz_slug && url_type && base_url) {
      fetchBoardData();
    }

    const timeInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleString());
    }, 1000);

    const refreshInterval = setInterval(() => {
      if (biz_slug && url_type && base_url) {
        fetchBoardData(false);
      }
    }, 10000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(refreshInterval);
    };
  }, [biz_slug, url_type, base_url]);

  const fetchBoardData = async (showLoading = true) => {
    if (showLoading) {
      setIsLoading(true);
    }
    setError(null);

    try {
      const boardApiUrl = `${process.env.REACT_APP_API_HOST}/api/admin/board-schedule-find-by-public_url-and-all-upcoming/${full_url}`;
      
      const boardResponse = await fetch(boardApiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const boardResult = await boardResponse.json();

      if (!boardResult?.success) {
        setError(boardResult?.message || 'Failed to load board schedule!');
        swalToast.toastError(boardResult?.message || 'Failed to load board schedule!', 3000);
        if (showLoading) setIsLoading(false);
        return;
      }

      const businessId = boardResult.data.board_schedule.business_id._id;
      setBoardData(boardResult.data.board_schedule);

      const schedulesApiUrl = `${process.env.REACT_APP_API_HOST}/api/admin/board-schedule-upcoming-and-expired/${businessId}`;
      
      const schedulesResponse = await fetch(schedulesApiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const schedulesResult = await schedulesResponse.json();

      if (schedulesResult?.success) {
        setUpcomingSchedules(schedulesResult.upcoming?.data || []);
        setExpiredSchedules(schedulesResult.expired?.data.reverse() || []);
        setCurrentTime(new Date().toLocaleString());
      } else {
        setError(schedulesResult?.message || 'Failed to load schedules!');
        swalToast.toastError(schedulesResult?.message || 'Failed to load schedules!', 3000);
      }
    } catch (error) {
      setError('Failed to load board schedule!');
      swalToast.toastError('Failed to load board schedule!', 3000);
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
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

  const getCountdown = (eventDate, statusType) => {
    if (statusType === 'expired') {
      if (!eventDate) return '✦ Expired';
      
      const now = new Date();
      const target = new Date(eventDate);
      const diffMs = now - target;
      
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      
      if (diffDays > 0) {
        return `✦ ${diffDays}d ${diffHours}h ago`;
      } else if (diffHours > 0) {
        return `✦ ${diffHours}h ${diffMinutes}m ago`;
      } else if (diffMinutes > 0) {
        return `✦ ${diffMinutes}m ago`;
      } else {
        return `✦ Just now`;
      }
    }
    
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

  const getStatusLabel = (eventDate, statusType) => {
    if (statusType === 'expired') return 'EXPIRED';
    
    if (!eventDate) return 'UPCOMING';
    
    const now = new Date();
    const target = new Date(eventDate);
    const diffMs = target - now;
    
    if (diffMs <= 0) return 'FINISHED';
    if (diffMs <= 24 * 60 * 60 * 1000) return 'TODAY';
    if (diffMs <= 48 * 60 * 60 * 1000) return 'TOMORROW';
    if (diffMs <= 3 * 24 * 60 * 60 * 1000) return 'SOON';
    return 'UPCOMING';
  };

  const getStatusColor = (eventDate, statusType) => {
    if (statusType === 'expired') return '#e74c3c';
    
    if (!eventDate) return '#2196F3';
    
    const now = new Date();
    const target = new Date(eventDate);
    const diffMs = target - now;
    
    if (diffMs <= 0) return '#e74c3c';
    if (diffMs <= 24 * 60 * 60 * 1000) return '#4CAF50';
    if (diffMs <= 3 * 24 * 60 * 60 * 1000) return '#FF9800';
    return '#2196F3';
  };

  const getLogo = () => {
    if (boardData?.business_id?.logo) {
      return boardData.business_id.logo;
    }
    return logo;
  };

  const isBoardExpired = boardData?.is_expired || false;
  const isBoardActive = boardData?.status === true;

  const fontFamily = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif";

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

  if (error || !boardData) {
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
          <h2 style={{ color: '#5D4037', marginBottom: '8px', fontFamily: fontFamily }}>
            Board Schedule Not Found
          </h2>
          <p style={{ color: '#8D7A6B', marginBottom: '20px', fontFamily: fontFamily }}>
            {error || 'The board schedule you are looking for does not exist or has been removed.'}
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
              fontFamily: fontFamily,
            }}
          >
            🔄 Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!isBoardActive || isBoardExpired) {
    let title = '';
    let message = '';
    let icon = '';

    if (!isBoardActive) {
      title = 'Board Schedule Inactive';
      message = 'This board schedule is currently inactive and not available for viewing.';
      icon = '🚫';
    } else if (isBoardExpired) {
      title = 'Board Schedule Expired';
      message = 'This board schedule is no longer available for viewing.';
      icon = '⏰';
    }

    return (
      <div style={{
        minHeight: '100vh',
        background: '#f5f0eb',
        padding: '20px',
        fontFamily: fontFamily,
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
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>{icon}</div>
          <h2 style={{
            color: !isBoardActive ? '#e67e22' : '#e74c3c',
            fontSize: '28px',
            fontWeight: '700',
            fontFamily: fontFamily,
            marginBottom: '8px',
          }}>
            {title}
          </h2>
          <p style={{
            color: '#8D7A6B',
            fontSize: '16px',
            fontFamily: fontFamily,
            marginBottom: '16px',
          }}>
            {message}
          </p>
          {boardData?.expired_date && isBoardExpired && (
            <p style={{
              color: '#8D7A6B',
              fontSize: '14px',
              fontFamily: fontFamily,
            }}>
              Expired on: {formatDateTime(boardData.expired_date)}
            </p>
          )}
          <div style={{
            marginTop: '20px',
            padding: '12px 20px',
            background: '#faf7f5',
            borderRadius: '4px',
            display: 'inline-block',
          }}>
            <span style={{ color: '#5D4037', fontSize: '14px', fontFamily: fontFamily }}>
              {boardData?.business_id?.name} • {boardData?.name}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const allSchedules = [...expiredSchedules, ...upcomingSchedules];

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f5f0eb',
      padding: '20px',
      fontFamily: fontFamily,
    }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #ffffff, #f0e8e0)',
        border: '2px solid #cccccc',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <img 
            src={getLogo()} 
            alt={boardData?.business_id?.name || 'Board Schedule'} 
            style={{ 
              height: '50px',
              width: 'auto',
              objectFit: 'contain',
              borderRadius: '8px',
              maxWidth: '100%',
            }} 
          />
          <div>
            <h1 style={{
              color: '#5D4037',
              fontSize: 'clamp(20px, 4vw, 32px)',
              fontWeight: '700',
              margin: 0,
              fontFamily: fontFamily,
              letterSpacing: '3px',
              textTransform: 'uppercase',
            }}>
              {boardData?.business_id?.name || 'Board Schedule'}
            </h1>
            <div style={{
              color: '#8D7A6B',
              fontSize: 'clamp(12px, 2vw, 14px)',
              marginTop: '2px',
              fontFamily: fontFamily,
              letterSpacing: '1px',
              wordBreak: 'break-word',
            }}>
              {boardData?.name} • {upcomingSchedules.length} Upcoming • {expiredSchedules.length} Expired
            </div>
          </div>
        </div>
        <div style={{
          color: '#5D4037',
          fontSize: 'clamp(18px, 3vw, 28px)',
          textAlign: 'right',
          fontFamily: fontFamily,
          letterSpacing: '1px',
        }}>
          <div style={{ fontWeight: 'bold', fontSize: 'clamp(16px, 2.5vw, 28px)' }}>{currentTime}</div>
          <div style={{ fontSize: 'clamp(10px, 1.5vw, 14px)', color: '#8D7A6B', fontWeight: 'normal' }}>
            LOCAL TIME
          </div>
        </div>
      </div>

      {/* Board Schedule Info */}
      <div style={{
        background: '#ffffff',
        border: '2px solid #e8e0d8',
        borderRadius: '8px',
        padding: 'clamp(15px, 2vw, 30px)',
        marginBottom: '20px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ color: '#8D7A6B', fontSize: 'clamp(11px, 1.5vw, 13px)', fontWeight: '600', letterSpacing: '1px' }}>
              BOARD SCHEDULE
            </div>
            <h2 style={{
              color: '#5D4037',
              fontSize: 'clamp(18px, 2.5vw, 24px)',
              margin: '4px 0',
              fontFamily: fontFamily,
              wordBreak: 'break-word',
            }}>
              {boardData?.name}
            </h2>
            {boardData?.description && (
              <p style={{
                color: '#5D4037',
                fontSize: 'clamp(14px, 1.8vw, 16px)',
                margin: '4px 0 0',
                fontFamily: fontFamily,
                lineHeight: '1.6',
                opacity: 0.85,
                wordBreak: 'break-word',
                whiteSpace: 'normal',
              }}>
                {boardData.description}
              </p>
            )}
          </div>
          <div style={{ textAlign: 'right', minWidth: '150px' }}>
            <div style={{ color: '#8D7A6B', fontSize: 'clamp(11px, 1.5vw, 13px)', fontWeight: '600', letterSpacing: '1px' }}>
              EXPIRES
            </div>
            <div style={{
              color: '#5D4037',
              fontSize: 'clamp(14px, 1.8vw, 18px)',
              fontWeight: '500',
              fontFamily: fontFamily,
            }}>
              {formatDateTime(boardData?.expired_date)}
            </div>
          </div>
        </div>
      </div>

      {/* Schedules Table */}
      <div style={{
        background: '#ffffff',
        border: '2px solid #e8e0d8',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
      }}>
        <div style={{
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: fontFamily,
            fontSize: 'clamp(14px, 1.5vw, 16px)',
            minWidth: '600px',
          }}>
            <thead>
              <tr style={{
                background: '#f8f4f0',
                borderBottom: '2px solid #bcbcbc',
              }}>
                <th style={{
                  padding: 'clamp(10px, 1.5vw, 16px) clamp(12px, 1.5vw, 20px)',
                  textAlign: 'left',
                  color: '#5D4037',
                  fontSize: 'clamp(11px, 1.2vw, 14px)',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  whiteSpace: 'nowrap',
                }}>Status</th>
                <th style={{
                  padding: 'clamp(10px, 1.5vw, 16px) clamp(12px, 1.5vw, 20px)',
                  textAlign: 'left',
                  color: '#5D4037',
                  fontSize: 'clamp(11px, 1.2vw, 14px)',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  whiteSpace: 'nowrap',
                }}>Schedule</th>
                <th style={{
                  padding: 'clamp(10px, 1.5vw, 16px) clamp(12px, 1.5vw, 20px)',
                  textAlign: 'left',
                  color: '#5D4037',
                  fontSize: 'clamp(11px, 1.2vw, 14px)',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  whiteSpace: 'nowrap',
                }}>Upcoming</th>
                <th style={{
                  padding: 'clamp(10px, 1.5vw, 16px) clamp(12px, 1.5vw, 20px)',
                  textAlign: 'center',
                  color: '#5D4037',
                  fontSize: 'clamp(11px, 1.2vw, 14px)',
                  fontWeight: '700',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  whiteSpace: 'nowrap',
                }}>Countdown</th>
              </tr>
            </thead>
            <tbody>
              {allSchedules.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{
                    padding: 'clamp(40px, 5vw, 80px) 20px',
                    textAlign: 'center',
                    color: '#8D7A6B',
                    fontFamily: fontFamily,
                  }}>
                    <div style={{ fontSize: 'clamp(40px, 5vw, 64px)', marginBottom: '16px' }}>📭</div>
                    <div style={{ fontSize: 'clamp(18px, 2.5vw, 24px)', color: '#5D4037' }}>No schedules</div>
                    <div style={{ fontSize: 'clamp(14px, 1.8vw, 16px)', color: '#8D7A6B', marginTop: '8px' }}>
                      No schedules found for this board
                    </div>
                  </td>
                </tr>
              ) : (
                allSchedules.map((schedule, index) => {
                  const statusType = schedule.status_type || 'upcoming';
                  const statusColor = getStatusColor(schedule.event_date, statusType);
                  const statusLabel = getStatusLabel(schedule.event_date, statusType);
                  const countdown = getCountdown(schedule.event_date, statusType);
                  const hasTodos = schedule.todos && schedule.todos.length > 0;
                  const isExpired = statusType === 'expired';
                  
                  // Check if this is the first upcoming schedule (next one)
                  const isFirstUpcoming = !isExpired && index === expiredSchedules.length;

                  return (
                    <React.Fragment key={schedule._id || index}>
                      <tr style={{
                        borderBottom: hasTodos ? 'none' : '1px solid #f0ece8',
                        transition: 'background 0.2s',
                        cursor: 'pointer',
                        background: isExpired ? '#fff5f5' : (isFirstUpcoming ? '#e85b0422' : (index % 2 === 0 ? '#ffffff' : '#faf7f5')),
                        opacity: isExpired ? 0.85 : 1,
                        borderLeft: isFirstUpcoming ? '4px solid #E85D04' : 'none',
                        boxShadow: isFirstUpcoming ? 'inset 0 0 20px rgba(232, 93, 4, 0.03)' : 'none',
                        animation: isFirstUpcoming ? 'fadeInOut 3s ease-in-out infinite' : 'none',
                      }}
                      onClick={() => {
                        if (schedule.public_url) {
                          window.open(`/public/${schedule.public_url}`, '_blank');
                        }
                      }}
                      >
                        <td style={{ padding: 'clamp(10px, 1.5vw, 14px) clamp(12px, 1.5vw, 20px)' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: 'clamp(3px, 0.5vw, 6px) clamp(10px, 1.5vw, 16px)',
                            borderRadius: '4px',
                            fontWeight: isFirstUpcoming ? '800' : '700',
                            letterSpacing: '1px',
                            fontSize: 'clamp(11px, 1.2vw, 14px)',
                            background: isFirstUpcoming ? '#E85D0415' : `${statusColor}15`,
                            color: isFirstUpcoming ? '#E85D04' : statusColor,
                            border: isFirstUpcoming ? '2px solid #E85D04' : `1px solid ${statusColor}30`,
                            whiteSpace: 'nowrap',
                          }}>
                            <span style={{
                              width: 'clamp(6px, 0.8vw, 8px)',
                              height: 'clamp(6px, 0.8vw, 8px)',
                              borderRadius: '50%',
                              background: isFirstUpcoming ? '#E85D04' : statusColor,
                              display: 'inline-block',
                              animation: (statusLabel === 'TODAY' || isFirstUpcoming) ? 'pulse 1.5s ease-in-out infinite' : 'none',
                            }} />
                            {isFirstUpcoming ? 'NEXT' : statusLabel}
                          </span>
                          {isExpired && (
                            <span style={{
                              marginLeft: '4px',
                              fontSize: 'clamp(9px, 1vw, 11px)',
                              color: '#e74c3c',
                              fontWeight: '400',
                            }}>
                              (Expired)
                            </span>
                          )}
                          {isFirstUpcoming && (
                            <span style={{
                              marginLeft: '8px',
                              fontSize: 'clamp(9px, 1vw, 11px)',
                              color: '#E85D04',
                              fontWeight: '500',
                              letterSpacing: '0.5px',
                            }}>
                              ⭐ Up Next
                            </span>
                          )}
                        </td>
                        <td style={{ padding: 'clamp(10px, 1.5vw, 14px) clamp(12px, 1.5vw, 20px)' }}>
                          <div style={{ 
                            fontWeight: isExpired ? '500' : (isFirstUpcoming ? '700' : '600'), 
                            color: isExpired ? '#8D7A6B' : '#5D4037',
                            fontSize: isFirstUpcoming ? 'clamp(17px, 2vw, 20px)' : 'clamp(15px, 1.8vw, 18px)',
                            letterSpacing: '0.5px',
                            fontFamily: fontFamily,
                            wordBreak: 'break-word',
                            textDecoration: isExpired ? 'none' : 'none',
                          }}>
                            {schedule.name}
                          </div>
                          <div style={{                      
                            color: isExpired ? '#A8A8A8' : '#5D4037',
                            fontFamily: fontFamily,
                            fontSize: 'clamp(13px, 1.5vw, 15px)',
                            opacity: isExpired ? 0.6 : 0.8,
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                            lineHeight: '1.4',
                          }}>
                            {schedule.description || 'No description'}
                          </div>
                        </td>
                        <td style={{ padding: 'clamp(10px, 1.5vw, 14px) clamp(12px, 1.5vw, 20px)' }}>
                          <div style={{ 
                            fontWeight: isExpired ? '500' : (isFirstUpcoming ? '600' : '500'), 
                            color: isExpired ? '#8D7A6B' : '#5D4037',
                            fontFamily: fontFamily,
                            fontSize: 'clamp(13px, 1.5vw, 15px)',
                            whiteSpace: 'normal',
                            wordBreak: 'break-word',
                          }}>
                            {formatDateTime(schedule.event_date)}
                          </div>
                        </td>
                        <td style={{
                          padding: 'clamp(10px, 1.5vw, 14px) clamp(12px, 1.5vw, 20px)',
                          textAlign: 'center',
                          fontWeight: isExpired ? '500' : (isFirstUpcoming ? '800' : 'bold'),
                          fontSize: isExpired ? 'clamp(14px, 2vw, 20px)' : (isFirstUpcoming ? 'clamp(24px, 3vw, 34px)' : 'clamp(18px, 2.5vw, 28px)'),
                          color: isFirstUpcoming ? '#E85D04' : statusColor,
                          fontFamily: fontFamily,
                          whiteSpace: 'nowrap',
                        }}>
                          {countdown}
                        </td>
                      </tr>

                      {hasTodos && (
                        <tr>
                          <td colSpan="4" style={{
                            padding: '4px clamp(12px, 1.5vw, 20px) 14px clamp(12px, 1.5vw, 20px)',
                            background: isExpired ? '#fff5f5' : (isFirstUpcoming ? '#e85b0422' : (index % 2 === 0 ? '#ffffff' : '#faf7f5')),
                            borderBottom: '1px solid #f0ece8',
                            borderLeft: isFirstUpcoming ? '4px solid #E85D04' : 'none',
                            animation: isFirstUpcoming ? 'fadeInOut 3s ease-in-out infinite' : 'none',
                          }}>
                            <div style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                              paddingLeft: 'clamp(8px, 1vw, 10px)',
                            }}>
                              {schedule.todos.map((todo, idx) => (
                                <div key={idx} style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  color: todo.is_completed ? '#4CAF50' : (isExpired ? '#8D7A6B' : '#5D4037'),
                                  fontFamily: fontFamily,
                                  flexWrap: 'wrap',
                                  opacity: isExpired ? 0.6 : 1,
                                }}>
                                  <span style={{ fontSize: 'clamp(14px, 1.5vw, 16px)' }}>
                                    {todo.is_completed ? '✅' : '📋'}
                                  </span>
                                  <span style={{ 
                                    textDecoration: todo.is_completed ? 'line-through' : 'none',
                                    opacity: todo.is_completed ? 0.6 : 1,
                                    wordBreak: 'break-word',
                                  }}>
                                    {todo.name}
                                  </span>
                                  {todo.value && (
                                    <span style={{ color: isExpired ? '#A8A8A8' : '#8D7A6B' }}>
                                      — {todo.value}
                                    </span>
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

        {/* Footer */}
        <div style={{
          padding: 'clamp(10px, 1.5vw, 14px) clamp(16px, 2vw, 24px)',
          background: '#faf7f5',
          borderTop: '2px solid #e8e0d8',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: 'clamp(11px, 1.2vw, 13px)',
          color: '#8D7A6B',
          fontFamily: fontFamily,
          letterSpacing: '1px',
        }}>
          <div>
            {upcomingSchedules.length} UPCOMING • {expiredSchedules.length} EXPIRED
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ marginRight: 'clamp(8px, 1vw, 16px)' }}>
              <span style={{ color: '#4CAF50' }}>●</span> TODAY
            </span>
            <span style={{ marginRight: 'clamp(8px, 1vw, 16px)' }}>
              <span style={{ color: '#FF9800' }}>●</span> SOON
            </span>
            <span style={{ marginRight: 'clamp(8px, 1vw, 16px)' }}>
              <span style={{ color: '#2196F3' }}>●</span> UPCOMING
            </span>
            <span>
              <span style={{ color: '#e74c3c' }}>●</span> EXPIRED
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
          
          @keyframes fadeInOut {
            0% { opacity: 1; }
            50% { opacity: 0.6; }
            100% { opacity: 1; }
          }
          
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
          
          @media (max-width: 768px) {
            .board-schedule-container {
              padding: 10px;
            }
          }
          
          @media (max-width: 480px) {
            .board-schedule-container {
              padding: 5px;
            }
          }
        `}
      </style>
    </div>
  );
}

export default BoardSchedule;