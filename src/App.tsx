import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout/Layout';

// Public Pages
import { Landing } from './pages/public/Landing';
import { Login } from './pages/public/Login';
import { About } from './pages/public/About';

// Player Pages
import { BrowseTurfs } from './pages/player/BrowseTurfs';
import { PlayerDashboard } from './pages/player/PlayerDashboard';
import { TurfDetails } from './pages/player/TurfDetails';

// Owner Pages
import { OwnerDashboard } from './pages/owner/OwnerDashboard';
import { ManageTurf } from './pages/owner/ManageTurf';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Login />} /> {/* Reusing Login for demo */}
            <Route path="/about" element={<About />} />

            {/* Player Routes */}
            <Route path="/turfs" element={<BrowseTurfs />} />
            <Route path="/turfs/:id" element={<TurfDetails />} />
            <Route path="/player/dashboard" element={<PlayerDashboard />} />

            {/* Owner Routes */}
            <Route path="/owner/dashboard" element={<OwnerDashboard />} />
            <Route path="/owner/turf/new" element={<ManageTurf />} />
            <Route path="/owner/turf/:id" element={<ManageTurf />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
