import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from 'react';
import { authAPI, marketAPI, subscribeSessionExpired } from '../services/api';

const UserContext = createContext();
const signedOutUser = { isLoggedIn: false, id: null, name: '', email: '', role: 'user' };

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(signedOutUser);

  const [goldPrice, setGoldPrice] = useState(null);
  const [goldLoading, setGoldLoading] = useState(true);
  const [goldUpdatedAt, setGoldUpdatedAt] = useState(null);
  const [goldCached, setGoldCached] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const [sessionExpired, setSessionExpired] = useState(false);
  const sessionRequestRef = useRef(0);
  const [error, setError] = useState(null);
  const goldRequestRef = useRef(null);

  const fetchGoldPrice = useCallback(async ({ showLoading = false } = {}) => {
    if (goldRequestRef.current) {
      return goldRequestRef.current;
    }

    if (showLoading) {
      setGoldLoading(true);
    }

    const request = (async () => {
      try {
        setError(null);
        const response = await marketAPI.getGoldPrice();
        const gold = response.data.gold;

        setGoldPrice(gold.price);
        setGoldUpdatedAt(gold.updatedAt);
        setGoldCached(Boolean(gold.cached));

        if (gold.isFallback) {
          setError('A temporary reference price is currently being displayed');
        }

        return gold;
      } catch {
        setError('The gold price could not be updated');
        return null;
      } finally {
        setGoldLoading(false);
      }
    })();

    goldRequestRef.current = request;

    try {
      return await request;
    } finally {
      goldRequestRef.current = null;
    }
  }, []);

  const checkAuth = useCallback(async () => {
    const requestId = ++sessionRequestRef.current;
    const token = localStorage.getItem('token');
    setSessionError('');
    if (!token) {
      setUser(signedOutUser);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await authAPI.getMe();
      if (requestId !== sessionRequestRef.current || localStorage.getItem('token') !== token) return;
      setUser({ isLoggedIn: true, ...response.data.user });
    } catch (error) {
      if (requestId !== sessionRequestRef.current || localStorage.getItem('token') !== token) return;
      // The API interceptor handles 401. Connectivity/server errors keep the token.
      setSessionError('We could not verify your session. Please try again.');
    } finally {
      if (requestId === sessionRequestRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const sessionRequests = sessionRequestRef;
    const unsubscribe = subscribeSessionExpired(() => {
      ++sessionRequests.current;
      setUser(signedOutUser);
      setSessionError('');
      setSessionExpired(true);
      setLoading(false);
    });
    checkAuth();
    return () => {
      unsubscribe();
      ++sessionRequests.current;
    };
  }, [checkAuth]);

  const completeAuthentication = ({ token, user: userInfo }) => {
    ++sessionRequestRef.current;
    localStorage.setItem('token', token);
    setUser({ isLoggedIn: true, ...userInfo });
    setSessionError('');
    setSessionExpired(false);
    setLoading(false);
  };

  const register = async (userData) => {
    const response = await authAPI.register(userData);
    completeAuthentication(response.data);
  };

  const login = async (credentials) => {
    const response = await authAPI.login(credentials);
    completeAuthentication(response.data);
  };

  const logout = () => {
    ++sessionRequestRef.current;
    localStorage.removeItem('token');
    setUser(signedOutUser);
    setSessionError('');
    setSessionExpired(false);
    setLoading(false);
  };

  const acknowledgeSessionExpired = useCallback(() => setSessionExpired(false), []);

  const value = {
    user,
    goldPrice,
    goldLoading,
    goldUpdatedAt,
    goldCached,
    loading,
    sessionError,
    sessionExpired,
    checkAuth,
    acknowledgeSessionExpired,
    error,
    register,
    login,
    logout,
    fetchGoldPrice
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};



