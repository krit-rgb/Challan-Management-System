import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import PoliceDashboard from './pages/PoliceDashboard';
import UserDashboard from './pages/UserDashboard';

/** Visitors see the landing page; signed-in users go straight to their portal. */
const Home = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page-loading">Loading...</div>;
  }

  if (!user) {
    return <Landing />;
  }

  return (
    <Navigate
      to={user.role === 'police' ? '/police' : '/dashboard'}
      replace
    />
  );
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute allowedRole="police" />}>
        <Route path="/police" element={<PoliceDashboard />} />
      </Route>

      <Route element={<ProtectedRoute allowedRole="user" />}>
        <Route path="/dashboard" element={<UserDashboard />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
