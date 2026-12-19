import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import LandingPage from "./LandingPage";
import CourseDetailsPage from "./CourseDetailsPage";
import ApplyPage from "./ApplyPage";
import LoginPage from "./LoginPage";
import GroupsPage from "./groups/GroupsPage";
import GroupFormPage from "./groups/GroupFormPage";
import GroupDetailPage from "./groups/GroupDetailPage";
import ApplicantsPage from "./applicants/ApplicantsPage";
import DashboardPage from "./DashboardPage";
import CoursesPage from "./CoursesPage";
import AppLayout from "../components/layout/AppLayout";
import NotFoundPage from "./NotFoundPage";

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
      <Route path="/apply" element={<ApplyPage />} />
      <Route path="/courses/:id" element={<CourseDetailsPage />} />
      <Route path="/courses/:id/apply" element={<ApplyPage />} />
      {/* Not linked anywhere, reachable only by typing /login */}
      <Route path="/login" element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />

      {/* Private: every page here shares the sidebar + profile layout */}
      <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/groups" element={<GroupsPage />} />
        <Route path="/groups/new" element={<GroupFormPage />} />
        <Route path="/groups/:id/edit" element={<GroupFormPage />} />
        <Route path="/groups/:id" element={<GroupDetailPage />} />
        <Route path="/admin/applicants" element={<ApplicantsPage />} />
      </Route>

     <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}