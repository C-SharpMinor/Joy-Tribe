import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { RequireAdminAuth } from './components/RequireAdminAuth';
import { AdminLivePage } from './pages/AdminLivePage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminTopicsPage } from './pages/AdminTopicsPage';
import { ViewerPage } from './pages/ViewerPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ViewerPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/live"
          element={
            <RequireAdminAuth>
              <AdminLivePage />
            </RequireAdminAuth>
          }
        />
        <Route
        path="/admin/topics"
        element={
          <RequireAdminAuth>
            <AdminTopicsPage />
          </RequireAdminAuth>
        }
      />
        <Route path="/admin" element={<Navigate to="/admin/live" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}