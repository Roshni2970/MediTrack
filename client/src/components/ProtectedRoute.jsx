import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Shows the page only if the user is logged in. Otherwise goes to /login.
function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading">
        <span className="spinner"></span> Loading...
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
