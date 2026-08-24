import { useState, useEffect } from 'react';

export const useBitrix = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBitrix, setIsBitrix] = useState(false);

  useEffect(() => {
    // Check if we're in Bitrix24
    const inBitrix = typeof BX24 !== 'undefined';
    setIsBitrix(inBitrix);

    // Check localStorage for user data
    const savedUser = localStorage.getItem('bitrix_user_data');
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setLoading(false);
        console.log('💾 User loaded from localStorage:', parsedUser);
      } catch (e) {
        localStorage.removeItem('bitrix_user_data');
      }
    }

    // Listen for user loaded events
    const handleUserLoaded = (event) => {
      if (event.detail) {
        setUser(event.detail);
        setLoading(false);
        console.log('👤 User loaded from event:', event.detail);
      }
    };

    window.addEventListener('bitrixUserLoaded', handleUserLoaded);

    return () => {
      window.removeEventListener('bitrixUserLoaded', handleUserLoaded);
    };
  }, []);

  return { user, loading, isBitrix };
};

export default useBitrix;