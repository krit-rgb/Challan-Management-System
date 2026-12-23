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
import PoliceDashboard from './pages/PoliceDashboard';
import VehicleLookup from './pages/VehicleLookup';

/** Visitors see the landing page; signed-in officers go straight to their desk. */
const Home = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page-loading">Loading...</div>;
  }

  return user ? <Navigate to="/police" replace /> : <Landing />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/check" element={<VehicleLookup />} />
      <Route path="/check/:registrationNumber" element={<VehicleLookup />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/police" element={<PoliceDashboard />} />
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
