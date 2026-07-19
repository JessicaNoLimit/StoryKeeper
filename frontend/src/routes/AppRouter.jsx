import { Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from '../pages/LandingPage.jsx';
import { LoginPage } from '../pages/LoginPage.jsx';
import { RegisterPage } from '../pages/RegisterPage.jsx';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage.jsx';
import { ResetPasswordPage } from '../pages/ResetPasswordPage.jsx';
import { ProfilePage } from '../pages/ProfilePage.jsx';
import { JournalLibraryPage } from '../pages/journal/JournalLibraryPage.jsx';
import { JournalNewEntryPage } from '../pages/journal/JournalNewEntryPage.jsx';
import { JournalEntryPage } from '../pages/journal/JournalEntryPage.jsx';
import { JournalDayPage } from '../pages/journal/JournalDayPage.jsx';
import { JournalCalendarPage } from '../pages/journal/JournalCalendarPage.jsx';
import { ProtectedRoute } from './ProtectedRoute.jsx';
import { PublicRoute } from './PublicRoute.jsx';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<Navigate to="/app/journal" replace />} />
        <Route path="/app/journal/new" element={<JournalNewEntryPage />} />
        <Route path="/app/journal/:id" element={<JournalEntryPage />} />
        <Route path="/app/journal" element={<JournalLibraryPage />} />
        <Route path="/app/calendar" element={<JournalCalendarPage />} />
        <Route path="/app/day/:date" element={<JournalDayPage />} />
        <Route path="/app/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
