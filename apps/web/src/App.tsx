import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import TranslatePage from './pages/TranslatePage';
import ScenariosPage from './pages/ScenariosPage';
import ScenarioDetailPage from './pages/ScenarioDetailPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import ReportsPage from './pages/ReportsPage';
import FavoritesPage from './pages/FavoritesPage';
import MembershipPage from './pages/MembershipPage';
import NotificationsPage from './pages/NotificationsPage';
import { useAuthStore } from './stores/authStore';

function AppInit() {
  const { init } = useAuthStore();
  useEffect(() => {
    init();
  }, [init]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInit />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/translate" element={<TranslatePage />} />
          <Route path="/translate/optimize" element={<TranslatePage defaultMode="optimize" />} />
          <Route path="/translate/decode" element={<TranslatePage defaultMode="decode" />} />
          <Route path="/scenarios" element={<ScenariosPage />} />
          <Route path="/scenarios/:id" element={<ScenarioDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/membership" element={<MembershipPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
