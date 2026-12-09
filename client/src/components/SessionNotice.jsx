import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContexts';
import './css/session-notice.css';

const SessionNotice = () => {
  const navigate = useNavigate();
  const { sessionError, sessionExpired, acknowledgeSessionExpired, checkAuth, loading } = useUser();

  useEffect(() => {
    if (sessionExpired) {
      navigate('/login', { replace: true, state: { sessionExpired: true } });
      acknowledgeSessionExpired();
    }
  }, [sessionExpired, navigate, acknowledgeSessionExpired]);

  if (!sessionError) return null;

  return (
    <div className="session-notice" role="alert">
      <p>{sessionError}</p>
      <button type="button" onClick={checkAuth} disabled={loading}>Try Again</button>
    </div>
  );
};

export default SessionNotice;
