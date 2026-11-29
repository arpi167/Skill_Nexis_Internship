import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, ready, authError } = useAuth();
  const location = useLocation();

  if (!ready) {
    return <p className="page-message">Checking your session…</p>;
  }
  if (authError) {
    return (
      <div className="page-message" role="alert">
        <p>{authError}</p>
        <button className="text-button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
