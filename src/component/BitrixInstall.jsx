import React, { useEffect, useState } from 'react';

const BitrixInstall = () => {
  const [installStatus, setInstallStatus] = useState('checking');

  useEffect(() => {
    // Check if we're in Bitrix24 context
    const isInBitrix = typeof BX24 !== 'undefined';
    
    console.log('🔍 Bitrix24 context detected:', isInBitrix);
    
    if (isInBitrix) {
      // We're inside Bitrix24, complete the installation
      completeInstallation();
    } else {
      // Not in Bitrix24, just show the app
      setInstallStatus('standalone');
      console.log('📱 App running outside Bitrix24');
    }
  }, []);

  const completeInstallation = () => {
    console.log('🚀 Starting Bitrix24 installation...');
    setInstallStatus('installing');

    try {
      // Step 1: Optional - Register any event handlers or placements
      // This is where you'd register your app's functionality
      registerBitrixEvents();

      // Step 2: Tell Bitrix24 that installation is complete
      BX24.installFinish();
      
      console.log('✅ Installation completed successfully!');
      setInstallStatus('installed');
      
      // Step 3: Get current user info after installation
      getCurrentUser();
      
    } catch (error) {
      console.error('❌ Installation error:', error);
      setInstallStatus('error');
    }
  };

  const registerBitrixEvents = () => {
    // Optional: Register event handlers if needed
    try {
      // Example: Register a placement
      // BX24.callMethod('placement.bind', {
      //   PLACEMENT: 'USER_PROFILE_TAB',
      //   HANDLER: 'https://bitrix24-ticket.web.app/ticket-request'
      // });
      
      // Example: Register an event
      // BX24.callMethod('event.bind', {
      //   EVENT: 'OnUserAdd',
      //   HANDLER: 'https://bitrix24-ticket.web.app/api/portal'
      // });
      
      console.log('📋 Events registered (if any)');
    } catch (error) {
      console.warn('⚠️ Event registration failed:', error);
    }
  };

  const getCurrentUser = () => {
    // After installation, get the current user
    if (typeof BX24 !== 'undefined') {
      BX24.callMethod('user.current', {}, (result) => {
        if (result.error()) {
          console.error('Error getting user:', result.error());
        } else {
          const user = result.data();
          console.log('👤 Current user:', user);
          
          // Save user data to localStorage
          const userData = {
            id: user.ID,
            email: user.EMAIL,
            name: user.NAME || 'User',
            lastName: user.LAST_NAME || '',
            fullName: `${user.NAME || ''} ${user.LAST_NAME || ''}`.trim() || 'User',
            position: user.WORK_POSITION || null,
            department: user.UF_DEPARTMENT || [],
            isOnline: user.IS_ONLINE === 'Y',
            lastLogin: user.LAST_LOGIN,
            photo: user.PERSONAL_PHOTO || null,
            timestamp: new Date().toISOString(),
          };
          
          localStorage.setItem('bitrix_user_data', JSON.stringify(userData));
          console.log('💾 User data saved:', userData);
          
          // Dispatch custom event for other components
          window.dispatchEvent(new CustomEvent('bitrixUserLoaded', { detail: userData }));
        }
      });
    }
  };

  // Render nothing - this is a background component
  return null;
};

export default BitrixInstall;