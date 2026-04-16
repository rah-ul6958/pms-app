import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Login from "../pages/Login";
import EmployeeDashboard from "../pages/EmployeeDashboard";
import ManagerDashboard from "../pages/ManagerDashboard";
import AdminDashboard from "../pages/AdminDashboard";
import CreateGoal from "../pages/CreateGoal";
import FeedbackForms from "../pages/FeedbackForms";
import GoalApproval from "../pages/GoalApproval";
import ProbationTracking from "../pages/ProbationTracking";
import CompanyGoals from "../pages/CompanyGoals";
import AutomationDashboard from "../pages/AutomationDashboard";

// Protected Route
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/employee"
          element={
            <ProtectedRoute requiredRole="employee">
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manager"
          element={
            <ProtectedRoute requiredRole="manager">
              <ManagerDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/create-goal"
          element={
            <ProtectedRoute>
              <CreateGoal />
            </ProtectedRoute>
          }
        />

        <Route
          path="/feedback"
          element={
            <ProtectedRoute>
              <FeedbackForms />
            </ProtectedRoute>
          }
        />

        <Route
          path="/goal-approval"
          element={
            <ProtectedRoute requiredRole="manager">
              <GoalApproval />
            </ProtectedRoute>
          }
        />

        <Route
          path="/probation"
          element={
            <ProtectedRoute requiredRole="admin">
              <ProbationTracking />
            </ProtectedRoute>
          }
        />

        <Route
          path="/company-goals"
          element={
            <ProtectedRoute>
              <CompanyGoals />
            </ProtectedRoute>
          }
        />

        <Route
          path="/automation"
          element={
            <ProtectedRoute requiredRole="admin">
              <AutomationDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;