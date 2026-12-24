import { Link, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AddMedicine from "./pages/AddMedicine.jsx";
import EditMedicine from "./pages/EditMedicine.jsx";

function App() {
  const location = useLocation();

  // Login and Register use their own full-screen glass layout
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  if (isAuthPage) {
    return (
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* These pages need login */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-medicine"
            element={
              <ProtectedRoute>
                <AddMedicine />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-medicine/:id"
            element={
              <ProtectedRoute>
                <EditMedicine />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={
              <div className="empty-state glass">
                <h3>Page not found</h3>
                <p>The page you are looking for does not exist.</p>
                <Link className="btn btn-small" to="/dashboard">
                  Go to Dashboard
                </Link>
              </div>
            }
          />
        </Routes>

        <footer className="footer">
          Student learning project. Not a real medical product. Sample data only.
        </footer>
      </main>
    </div>
  );
}

export default App;
