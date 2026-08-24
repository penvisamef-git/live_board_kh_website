// src/page/public/Segment/MutilBoard.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Loading from '../../../component/Loading/Loading.component';
import logo from '../../../asset/gif/logo.svg';
import SwalToast from '../../../component/SwalToast/SwalToast';

function MutilBoard({ biz_slug, url_type, base_url, full_url }) {
  const navigate = useNavigate();
  const swalToast = new SwalToast();
  const [isLoading, setIsLoading] = useState(true);
  const [boardData, setBoardData] = useState(null);
  const [currentScreen, setCurrentScreen] = useState(null);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    if (biz_slug && url_type && base_url) {
      fetchBoardData();
    }

    // Update current time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date().toLocaleString());
    }, 1000);

    // Auto-refresh every 10 seconds - silent refresh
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
      // Use the API endpoint to get multiboard by public URL
      const apiUrl = `${process.env.REACT_APP_API_HOST}/api/admin/multiboard-find-by-url-board/${full_url}`;
      
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const result = await response.json();

      if (result?.success) {
        console.log('✅ Multiboard data:', result);
        setBoardData(result.data);
        setCurrentScreen(result.data.current_screen);
        setCurrentTime(new Date().toLocaleString());
      } else {
        setError(result?.message || 'Failed to load multiboard!');
      }
    } catch (error) {
      setError('Failed to load multiboard!');
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  };

  // Render a single screen with name label
  const renderScreen = (screen, index, totalScreens) => {
    return (
      <div
        key={index}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          background: '#fff',
        }}
      >
        <iframe
          src={screen.url}
          title={screen.name || `Screen ${index + 1}`}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 'none',
            margin: 0,
            padding: 0,
          }}
          allowFullScreen
          sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals"
          loading="lazy"
        />
        {/* Screen Name Label - Bottom Center */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0, 0, 0, 0.6)',
            color: '#ccc',
            padding: '6px 16px',
            borderRadius: '20px',
            fontSize: '14px',
            fontFamily: "'Inter', sans-serif",
            fontWeight: '500',
            letterSpacing: '0.5px',
            backdropFilter: 'blur(4px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            whiteSpace: 'nowrap',
            maxWidth: '80%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          {screen.name || `Screen ${index + 1}`}
        </div>
      </div>
    );
  };

  // Render screens based on screen_type
  const renderScreens = (screens, screenType) => {
    // Screen Type 1: Full screen (1 screen)
    if (screenType === 1) {
      return (
        <div style={{
          width: '100%',
          height: '100%',
          background: '#000',
        }}>
          {screens.map((screen, index) => renderScreen(screen, index, screens.length))}
        </div>
      );
    }

    // Screen Type 2: Left and Right 50% (2 screens side by side)
    if (screenType === 2) {
      return (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          width: '100%',
          height: '100%',
          gap: '2px',
          background: '#000',
        }}>
          {screens.map((screen, index) => renderScreen(screen, index, screens.length))}
        </div>
      );
    }

    // Screen Type 3: Up and Down 50% (2 screens stacked)
    if (screenType === 3) {
      return (
        <div style={{
          display: 'grid',
          gridTemplateRows: '1fr 1fr',
          width: '100%',
          height: '100%',
          gap: '2px',
          background: '#000',
        }}>
          {screens.map((screen, index) => renderScreen(screen, index, screens.length))}
        </div>
      );
    }

    // Screen Type 4: Left 50%, Right 50% split into top and bottom (3 screens)
    if (screenType === 4) {
      return (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          width: '100%',
          height: '100%',
          gap: '2px',
          background: '#000',
        }}>
          {/* Screen 1: Left - spans full height (2 rows) */}
          {screens[0] && (
            <div
              style={{
                position: 'relative',
                gridRow: '1 / 3',
                gridColumn: '1 / 2',
                overflow: 'hidden',
                background: '#fff',
                height: '100%',
              }}
            >
              <iframe
                src={screens[0].url}
                title={screens[0].name || 'Screen 1'}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  margin: 0,
                  padding: 0,
                }}
                allowFullScreen
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals"
                loading="lazy"
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(0, 0, 0, 0.6)',
                  color: '#ccc',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  whiteSpace: 'nowrap',
                  maxWidth: '80%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  pointerEvents: 'none',
                  zIndex: 10,
                }}
              >
                {screens[0].name || 'Screen 1'}
              </div>
            </div>
          )}

          {/* Screen 2: Right Top */}
          {screens[1] && (
            <div
              style={{
                position: 'relative',
                gridRow: '1 / 2',
                gridColumn: '2 / 3',
                overflow: 'hidden',
                background: '#fff',
                height: '100%',
              }}
            >
              <iframe
                src={screens[1].url}
                title={screens[1].name || 'Screen 2'}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  margin: 0,
                  padding: 0,
                }}
                allowFullScreen
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals"
                loading="lazy"
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(0, 0, 0, 0.6)',
                  color: '#ccc',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  whiteSpace: 'nowrap',
                  maxWidth: '80%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  pointerEvents: 'none',
                  zIndex: 10,
                }}
              >
                {screens[1].name || 'Screen 2'}
              </div>
            </div>
          )}

          {/* Screen 3: Right Bottom */}
          {screens[2] && (
            <div
              style={{
                position: 'relative',
                gridRow: '2 / 3',
                gridColumn: '2 / 3',
                overflow: 'hidden',
                background: '#fff',
                height: '100%',
              }}
            >
              <iframe
                src={screens[2].url}
                title={screens[2].name || 'Screen 3'}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  margin: 0,
                  padding: 0,
                }}
                allowFullScreen
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals"
                loading="lazy"
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(0, 0, 0, 0.6)',
                  color: '#ccc',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  whiteSpace: 'nowrap',
                  maxWidth: '80%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  pointerEvents: 'none',
                  zIndex: 10,
                }}
              >
                {screens[2].name || 'Screen 3'}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Screen Type 5: Right 50%, Left 50% split into top and bottom (3 screens)
    if (screenType === 5) {
      return (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          width: '100%',
          height: '100%',
          gap: '2px',
          background: '#000',
        }}>
          {/* Screen 2: Left Top */}
          {screens[1] && (
            <div
              style={{
                position: 'relative',
                gridRow: '1 / 2',
                gridColumn: '1 / 2',
                overflow: 'hidden',
                background: '#fff',
                height: '100%',
              }}
            >
              <iframe
                src={screens[1].url}
                title={screens[1].name || 'Screen 2'}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  margin: 0,
                  padding: 0,
                }}
                allowFullScreen
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals"
                loading="lazy"
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(0, 0, 0, 0.6)',
                  color: '#ccc',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  whiteSpace: 'nowrap',
                  maxWidth: '80%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  pointerEvents: 'none',
                  zIndex: 10,
                }}
              >
                {screens[1].name || 'Screen 2'}
              </div>
            </div>
          )}

          {/* Screen 3: Left Bottom */}
          {screens[2] && (
            <div
              style={{
                position: 'relative',
                gridRow: '2 / 3',
                gridColumn: '1 / 2',
                overflow: 'hidden',
                background: '#fff',
                height: '100%',
              }}
            >
              <iframe
                src={screens[2].url}
                title={screens[2].name || 'Screen 3'}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  margin: 0,
                  padding: 0,
                }}
                allowFullScreen
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals"
                loading="lazy"
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(0, 0, 0, 0.6)',
                  color: '#ccc',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  whiteSpace: 'nowrap',
                  maxWidth: '80%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  pointerEvents: 'none',
                  zIndex: 10,
                }}
              >
                {screens[2].name || 'Screen 3'}
              </div>
            </div>
          )}

          {/* Screen 1: Right - spans full height (2 rows) */}
          {screens[0] && (
            <div
              style={{
                position: 'relative',
                gridRow: '1 / 3',
                gridColumn: '2 / 3',
                overflow: 'hidden',
                background: '#fff',
                height: '100%',
              }}
            >
              <iframe
                src={screens[0].url}
                title={screens[0].name || 'Screen 1'}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  margin: 0,
                  padding: 0,
                }}
                allowFullScreen
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-modals"
                loading="lazy"
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(0, 0, 0, 0.6)',
                  color: '#ccc',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '14px',
                  fontFamily: "'Inter', sans-serif",
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  whiteSpace: 'nowrap',
                  maxWidth: '80%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  pointerEvents: 'none',
                  zIndex: 10,
                }}
              >
                {screens[0].name || 'Screen 1'}
              </div>
            </div>
          )}
        </div>
      );
    }

    // Screen Type 6: 2x2 grid (2 screens on top, 2 screens on bottom)
    if (screenType === 6) {
      return (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gridTemplateRows: '1fr 1fr',
          width: '100%',
          height: '100%',
          gap: '2px',
          background: '#000',
        }}>
          {screens.map((screen, index) => renderScreen(screen, index, screens.length))}
        </div>
      );
    }

    // Default: Full screen
    return (
      <div style={{
        width: '100%',
        height: '100%',
        background: '#000',
      }}>
        {screens.map((screen, index) => renderScreen(screen, index, screens.length))}
      </div>
    );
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

  if (error || !boardData || !currentScreen) {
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
          <h2 style={{ color: '#5D4037', marginBottom: '8px', fontFamily: "'Inter', sans-serif" }}>
            Multiboard Not Found
          </h2>
          <p style={{ color: '#8D7A6B', marginBottom: '20px', fontFamily: "'Inter', sans-serif" }}>
            {error || 'The multiboard you are looking for does not exist or has been removed.'}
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

  // ✅ Check if board is inactive
  if (!boardData.status) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f5f0eb',
        padding: '20px',
        fontFamily: "'Inter', sans-serif",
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
          <div style={{ fontSize: '64px', marginBottom: '16px' }}>🚫</div>
          <h2 style={{
            color: '#e67e22',
            fontSize: '28px',
            fontWeight: '700',
            fontFamily: "'Inter', sans-serif",
            marginBottom: '8px',
          }}>
            Multiboard Inactive
          </h2>
          <p style={{
            color: '#8D7A6B',
            fontSize: '16px',
            fontFamily: "'Inter', sans-serif",
            marginBottom: '16px',
          }}>
            This multiboard is currently inactive and not available for viewing.
          </p>
          <div style={{
            marginTop: '20px',
            padding: '12px 20px',
            background: '#faf7f5',
            borderRadius: '4px',
            display: 'inline-block',
          }}>
            <span style={{ color: '#5D4037', fontSize: '14px', fontFamily: "'Inter', sans-serif" }}>
              {boardData?.business_id?.name} • {boardData?.name}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Get all screens
  const screens = boardData.screens || [];
  const screenType = boardData.screen_type || 1;

  // ✅ Render screens based on screen_type
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      margin: 0,
      padding: 0,
      overflow: 'hidden',
      background: '#000',
      zIndex: 9999,
    }}>
      {renderScreens(screens, screenType)}
    </div>
  );
}

export default MutilBoard;