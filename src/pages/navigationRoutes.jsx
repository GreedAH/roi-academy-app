import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import LandingPage from "./LandingPage";
import LoginPage from "./LoginPage";
import GroupsPage from "./groups/GroupsPage";
import GroupFormPage from "./groups/GroupFormPage";
import GroupDetailPage from "./groups/GroupDetailPage";
import ApplicantsPage from "./applicants/ApplicantsPage";
import DashboardPage from "./DashboardPage";
import LayoutPlaceholderPage from "./LayoutPlaceholderPage";
import AppLayout from "../components/layout/AppLayout";
import CertificatePreviewPage from "./certificate/CertificatePreviewPage";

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

      {/* Private: every page here shares the sidebar + profile layout */}
      <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/courses" element={<LayoutPlaceholderPage title="Courses" />} />
        <Route path="/groups" element={<GroupsPage />} />
        <Route path="/groups/new" element={<GroupFormPage />} />
        <Route path="/groups/:id/edit" element={<GroupFormPage />} />
        <Route path="/groups/:id" element={<GroupDetailPage />} />
        <Route path="/admin/applicants" element={<ApplicantsPage />} />
        <Route path="/admin/certificate-preview" element={<CertificatePreviewPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}