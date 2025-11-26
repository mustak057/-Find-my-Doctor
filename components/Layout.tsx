import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from './UIComponents';
import { 
  LogOut, 
  LayoutDashboard, 
  Calendar, 
  User as UserIcon, 
  Menu, 
  X,
  Stethoscope,
  MessageSquare,
  Clock
} from 'lucide-react';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const DashboardLayout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const doctorLinks = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'appointments', label: 'Appointments', icon: <Calendar size={20} /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare size={20} /> },
    { id: 'availability', label: 'Availability', icon: <Clock size={20} /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon size={20} /> },
  ];

  const patientLinks = [
    { id: 'dashboard', label: 'Find Doctors', icon: <Stethoscope size={20} /> },
    { id: 'appointments', label: 'My Bookings', icon: <Calendar size={20} /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare size={20} /> },
    { id: 'profile', label: 'Profile', icon: <UserIcon size={20} /> },
  ];

  const links = user?.role === UserRole.DOCTOR ? doctorLinks : patientLinks;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0">
        <div className="p-6 border-b border-slate-100 flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">F</div>
          <span className="text-xl font-bold text-slate-900">Find my Doctor</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          {links.map((link) => (
            <button
              key={link.id}
              onClick={() => onTabChange(link.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                activeTab === link.id 
                  ? 'bg-primary-50 text-primary-700' 
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {link.icon}
              {link.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 mb-4 px-2">
             <img src={user?.avatar || "https://picsum.photos/40/40"} alt="User" className="w-10 h-10 rounded-full bg-slate-200 object-cover" />
             <div className="flex-1 min-w-0">
               <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
               <p className="text-xs text-primary-600 font-semibold truncate">{user?.username}</p>
             </div>
          </div>
          <Button variant="outline" size="sm" className="w-full justify-start gap-2" onClick={logout}>
            <LogOut size={16} />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <header className="md:hidden h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">F</div>
            <span className="font-bold text-slate-900">Find my Doctor</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600">
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-20 bg-white pt-16 px-4 pb-4 flex flex-col">
            <nav className="flex-1 space-y-2 mt-4">
              {links.map((link) => (
                <button
                  key={link.id}
                  onClick={() => {
                    onTabChange(link.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium ${
                    activeTab === link.id 
                      ? 'bg-primary-50 text-primary-700' 
                      : 'text-slate-600'
                  }`}
                >
                  {link.icon}
                  {link.label}
                </button>
              ))}
            </nav>
            <div className="mt-auto border-t border-slate-100 pt-4 flex flex-col gap-3">
               <div className="flex items-center gap-3 px-2">
                 <img src={user?.avatar || "https://picsum.photos/40/40"} alt="User" className="w-10 h-10 rounded-full bg-slate-200 object-cover" />
                 <div>
                    <p className="text-sm font-bold text-slate-900">{user?.name}</p>
                    <p className="text-xs text-primary-600 font-medium">{user?.username}</p>
                 </div>
              </div>
              <Button variant="destructive" className="w-full" onClick={logout}>Sign Out</Button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};