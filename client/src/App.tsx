import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AdminLayout } from './components/AdminLayout';
import { RequireAdminAuth } from './components/RequireAdminAuth';
import { ViewerLayout } from './components/ViewerLayout';
import { AdminLivePage } from './pages/AdminLivePage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPasswordPage } from './pages/AdminPasswordPage';
import { AdminPollsPage } from './pages/AdminPollsPage';
import { AdminQueuePage } from './pages/AdminQueuePage';
import { AdminTopicsPage } from './pages/AdminTopicsPage';
import { BrownsCouchPage } from './pages/BrownsCouchPage';
import { LiveShowPage } from './pages/LiveShowPage';
import { ViewerPage } from './pages/ViewerPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Viewer Experience (Persistent Mobile Liquid Glass Bottom Dock) */}
        <Route element={<ViewerLayout />}>
          <Route path="/" element={<ViewerPage />} />
          <Route path="/live-show" element={<LiveShowPage />} />
          <Route path="/browns-couch" element={<BrownsCouchPage />} />
        </Route>

        {/* Admin Sign-In */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Protected Producer Control Center (Shared AdminLayout & Persistent SSE) */}
        <Route
          path="/admin"
          element={
            <RequireAdminAuth>
              <AdminLayout />
            </RequireAdminAuth>
          }
        >
          <Route index element={<Navigate to="/admin/live" replace />} />
          <Route path="live" element={<AdminLivePage />} />
          <Route path="queue" element={<AdminQueuePage />} />
          <Route path="polls" element={<AdminPollsPage />} />
          <Route path="topics" element={<AdminTopicsPage />} />
          <Route path="password" element={<AdminPasswordPage />} />
          <Route path="*" element={<Navigate to="/admin/live" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}