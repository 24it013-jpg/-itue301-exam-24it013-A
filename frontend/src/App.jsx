import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ApiLogger from './components/ApiLogger.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookParcelPage from './pages/BookParcelPage.jsx';
import MyParcelsPage from './pages/MyParcelsPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AccountPage from './pages/AccountPage.jsx';

// AgentPanel is loaded lazily: Vite builds it into its own JavaScript chunk.
const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'));

function App() {
  return (
    <>
      <NavBar />

      {/* Floating panel that shows every API call the app makes. */}
      <ApiLogger />

      {/* Meaningful fallback shown while the AgentPanel chunk downloads. */}
      <Suspense
        fallback={
          <div className="page">
            <p className="info">Loading agent tools…</p>
          </div>
        }
      >
        <Routes>
          {/* Public */}
          <Route path="/" element={<LoginPage />} />

          {/* Protected - any logged-in user */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/book"
            element={
              <ProtectedRoute>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />

          {/* Protected - agent (or admin) only */}
          <Route
            path="/agent"
            element={
              <ProtectedRoute allowedRoles={['agent', 'admin']}>
                <AgentPanel />
              </ProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<LoginPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
