import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import LandingPage from "./LandingPage";
import LoginPage from "./LoginPage";
import DashboardPage from "./DashboardPage";

// Only admins ever log in, so any logged-in user is an admin.
function PrivateRoute({ children }) {
  const { user } = useUser();
  return user ? children : <Navigate to="/login" replace />;
}

// Logged-in admins skip the login page.
function PublicOnlyRoute({ children }) {
  const { user } = useUser();
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function NavigationRoutes() {
  const { user } = useUser();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // A logged-in admin who opens the app (new tab or browser session) on the landing page lands on the
  // dashboard. Only the first load of a session counts, so typing "/" later still shows the landing page.
  useEffect(() => {
    if (user && pathname === "/" && !sessionStorage.getItem("entered")) {
      navigate("/dashboard", { replace: true });
    }
    sessionStorage.setItem("entered", "1");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      {/* Not linked anywhere, reachable only by typing /login */}
      <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />

      {/* Private */}
      <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
