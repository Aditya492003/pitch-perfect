import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/layout/Layout';

// Public Pages
import { SignIn, SignUp } from '@clerk/clerk-react';
import { Landing } from './pages/public/Landing';
import { About } from './pages/public/About';
import { Onboarding } from './pages/public/Onboarding';

// Auth Protection
import { RoleGuard } from './components/auth/RoleGuard';

// Player Pages
import { BrowseTurfs } from './pages/player/BrowseTurfs';
import { PlayerDashboard } from './pages/player/PlayerDashboard';
import { TurfDetails } from './pages/player/TurfDetails';

// Owner Pages
import { OwnerDashboard } from './pages/owner/OwnerDashboard';
import { ManageTurf } from './pages/owner/ManageTurf';

// Manager Pages
import { ManagerDashboard } from './pages/manager/ManagerDashboard';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<div className="flex justify-center py-20"><SignIn routing="path" path="/login" fallbackRedirectUrl="/onboarding" signUpUrl="/signup" /></div>} />
            <Route path="/signup" element={<div className="flex justify-center py-20"><SignUp routing="path" path="/signup" fallbackRedirectUrl="/onboarding" signInUrl="/login" /></div>} />
            <Route path="/about" element={<About />} />
            
            {/* Onboarding */}
            <Route path="/onboarding" element={<Onboarding />} />

            {/* Player Routes */}
            <Route path="/turfs" element={<BrowseTurfs />} />
            <Route path="/turfs/:id" element={<TurfDetails />} />
            <Route path="/player/dashboard" element={<RoleGuard allowedRole="player"><PlayerDashboard /></RoleGuard>} />

            {/* Owner Routes */}
            <Route path="/owner/dashboard" element={<RoleGuard allowedRole="owner"><OwnerDashboard /></RoleGuard>} />
            <Route path="/owner/turf/new" element={<RoleGuard allowedRole="owner"><ManageTurf /></RoleGuard>} />
            <Route path="/owner/turf/:id" element={<RoleGuard allowedRole="owner"><ManageTurf /></RoleGuard>} />

            {/* Manager Routes */}
            <Route path="/manager/dashboard" element={<RoleGuard allowedRole="manager"><ManagerDashboard /></RoleGuard>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
