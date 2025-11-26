import React from 'react';
import { Button } from '../components/UIComponents';

interface LandingProps {
  onNavigate: (page: string) => void;
}

export const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="border-b border-slate-100 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center text-white font-bold">F</div>
            <span className="text-xl font-bold text-slate-900">Find my Doctor</span>
          </div>
          <div className="flex gap-4">
            <Button variant="ghost" onClick={() => onNavigate('login')}>Log In</Button>
            <Button onClick={() => onNavigate('register')}>Sign Up</Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="max-w-7xl mx-auto px-4 py-16 md:py-24 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight mb-6">
          Healthcare simplified for <br />
          <span className="text-primary-600">everyone.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10">
          Book appointments with top doctors, manage clinic schedules, and handle payments — all in one unified platform.
        </p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <Button size="lg" className="px-8" onClick={() => onNavigate('register')}>Sign Up as Patient</Button>
          <Button size="lg" variant="outline" className="px-8" onClick={() => onNavigate('register')}>Sign Up as Doctor</Button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="bg-slate-50 py-16">
         <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
               <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
               </div>
               <h3 className="text-lg font-bold mb-2">Instant Booking</h3>
               <p className="text-slate-500">Real-time availability checks and instant confirmation for appointments.</p>
            </div>
            <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
               <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600 mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
               </div>
               <h3 className="text-lg font-bold mb-2">Verified Doctors</h3>
               <p className="text-slate-500">Every doctor on our platform is verified and vetted for quality assurance.</p>
            </div>
            <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
               <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mb-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"></path></svg>
               </div>
               <h3 className="text-lg font-bold mb-2">Direct Chat</h3>
               <p className="text-slate-500">Communicate directly with your specialist before and after consultation.</p>
            </div>
         </div>
      </div>
    </div>
  );
};