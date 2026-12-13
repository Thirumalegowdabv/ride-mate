import { useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import CreateRideModal from './components/CreateRideModal';
import AuthPage from './pages/AuthPage';
import RideBoard from './pages/RideBoard';
import MyTrips from './pages/MyTrips';

function AppRoutes() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const loadingView = (
    <div className="app-loading">Getting your ride ready…</div>
  );
  const authRoute = loading
    ? loadingView
    : user
      ? <Navigate to="/" replace />
      : <AuthPage />;
  const protectedRoute = (page) =>
    loading ? loadingView : user ? page : <Navigate to="/auth" replace />;

  return (
    <>
      {user && location.pathname !== '/auth' && (
        <Navbar onOpenCreateModal={() => setIsCreateModalOpen(true)} />
      )}
      <Routes>
        <Route path="/auth" element={authRoute} />
        <Route
          path="/"
          element={protectedRoute(
            <RideBoard refreshTrigger={refreshTrigger} />,
          )}
        />
        <Route
          path="/my-trips"
          element={protectedRoute(
            <MyTrips refreshTrigger={refreshTrigger} />,
          )}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CreateRideModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onRideCreated={() => setRefreshTrigger((prev) => prev + 1)}
      />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
