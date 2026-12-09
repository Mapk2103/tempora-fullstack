import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContexts';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading, sessionError, sessionExpired } = useUser();

  // SessionNotice owns the redirect so the login page receives its explanation.
  if (sessionExpired) return null;

  if (loading) {
    return (
      <main className="page-state">
        <div className="state-spinner" aria-hidden="true" />
        <h1>Verifying your session</h1>
      </main>
    );
  }

  if (sessionError && !user.isLoggedIn) {
    return (
      <main className="page-state">
        <h1>Session verification unavailable</h1>
        <p>Your session has been kept. Use Try Again above to reconnect.</p>
      </main>
    );
  }

  if (!user.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
