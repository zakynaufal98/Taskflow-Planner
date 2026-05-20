import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import Layout from '../components/layout/Layout';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import AchievementPage from '../pages/achievements/AchievementPage';
import ProfilePage from '../pages/profile/ProfilePage';
import SettingsPage from '../pages/settings/SettingsPage';
import AddTaskPage from '../pages/tasks/AddTaskPage';
import DailyTaskPage from '../pages/tasks/DailyTaskPage';
import EditTaskPage from '../pages/tasks/EditTaskPage';
import TaskDetailPage from '../pages/tasks/TaskDetailPage';
import WeeklyTaskPage from '../pages/tasks/WeeklyTaskPage';
import AnnualPlannerPage from '../pages/planner/AnnualPlannerPage';
import MonthlyPlannerPage from '../pages/planner/MonthlyPlannerPage';
import ProgressReportPage from '../pages/dashboard/ProgressReportPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tasks/daily" element={<DailyTaskPage />} />
          <Route path="/tasks/weekly" element={<WeeklyTaskPage />} />
          <Route path="/tasks/add" element={<AddTaskPage />} />
          <Route path="/tasks/:id" element={<TaskDetailPage />} />
          <Route path="/tasks/:id/edit" element={<EditTaskPage />} />
          <Route path="/planner/monthly" element={<MonthlyPlannerPage />} />
          <Route path="/planner/annual" element={<AnnualPlannerPage />} />
          <Route path="/progress-report" element={<ProgressReportPage />} />
          <Route path="/achievements" element={<AchievementPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
