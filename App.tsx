import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { UserRole } from './types';
import { DashboardLayout } from './components/Layout';

// Pages
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { DoctorDashboard } from './pages/doctor/DoctorDashboard';
import { AvailabilityManager } from './pages/doctor/AvailabilityManager';
import { ProfileSettings } from './pages/doctor/ProfileSettings';
import { PatientDashboard } from './pages/patient/PatientDashboard';
import { PatientProfileSettings } from './pages/patient/PatientProfileSettings';

// Placeholder for other tabs
const PlaceholderPage: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex flex-col items-center justify-center h-full text-slate-400">
    <div className="bg-slate-100 p-6 rounded-full mb-4">
       <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
    </div>
    <h2 className="text-2xl font-bold text-slate-700">{title}</h2>
    <p>This feature is coming soon in the next update.</p>
  </div>
);

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  const [currentPage, setCurrentPage] = useState<string>('landing');
  const [activeTab, setActiveTab] = useState('dashboard');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  // Unauthenticated Routing
  if (!user) {
    if (currentPage === 'login') return <Login onNavigate={setCurrentPage} />;
    if (currentPage === 'register') return <Register onNavigate={setCurrentPage} />;
    return <Landing onNavigate={setCurrentPage} />;
  }

  // Authenticated Routing (Dashboard)
  const renderDashboardContent = () => {
    // Shared tabs logic could go here, differentiating by role
    switch (activeTab) {
      case 'dashboard':
        return user.role === UserRole.DOCTOR ? <DoctorDashboard /> : <PatientDashboard />;
      case 'appointments':
        // Reuse Dashboard for simplicity in demo, or create specific list view
        return user.role === UserRole.DOCTOR ? <DoctorDashboard /> : <PatientDashboard />; 
      case 'availability':
        return user.role === UserRole.DOCTOR ? <AvailabilityManager /> : <PlaceholderPage title="Not Authorized" />;
      case 'messages':
        return <PlaceholderPage title="Messages & Chat" />;
      case 'profile':
        return user.role === UserRole.DOCTOR ? <ProfileSettings /> : <PatientProfileSettings />;
      default:
        return <PlaceholderPage title="Not Found" />;
    }
  };

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderDashboardContent()}
    </DashboardLayout>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;