import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Button, Input, Card, CardContent, CardHeader, CardTitle } from '../components/UIComponents';
import { Smartphone, ArrowRight, Lock } from 'lucide-react';

export const Login: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const { requestOTP, verifyLoginOTP } = useAuth();
  const [role, setRole] = useState<UserRole>(UserRole.PATIENT);
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    setLoading(true);
    setError('');
    try {
      await requestOTP(phone);
      setStep('OTP');
    } catch (err) {
      setError('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await verifyLoginOTP(phone, otp, role);
      // Success will automatically redirect via App.tsx
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex justify-center mb-4">
             <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl">F</div>
          </div>
          <CardTitle className="text-center text-2xl">Welcome Back</CardTitle>
          <p className="text-center text-slate-500 text-sm">Secure Login via WhatsApp</p>
        </CardHeader>
        <CardContent>
          
            {/* Role Switcher */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg mb-6">
              <button 
                type="button" 
                onClick={() => setRole(UserRole.PATIENT)}
                disabled={step === 'OTP'}
                className={`text-sm font-medium py-2 rounded-md transition-all ${role === UserRole.PATIENT ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
              >
                Patient
              </button>
              <button 
                type="button" 
                onClick={() => setRole(UserRole.DOCTOR)}
                disabled={step === 'OTP'}
                className={`text-sm font-medium py-2 rounded-md transition-all ${role === UserRole.DOCTOR ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
              >
                Doctor
              </button>
            </div>

            {step === 'PHONE' ? (
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div className="space-y-1">
                   <label className="text-sm font-medium">WhatsApp Number</label>
                   <div className="relative">
                      <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <Input 
                        placeholder="1234567890" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        className="pl-9 font-mono"
                      />
                   </div>
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                <Button className="w-full" type="submit" isLoading={loading}>
                  Send Verification Code <ArrowRight className="ml-2 h-4 w-4"/>
                </Button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div className="p-4 bg-primary-50 rounded-lg text-sm text-primary-800 mb-4">
                  We've sent a 4-digit code to <b>{phone}</b> on WhatsApp.
                  <br/>
                  <span className="text-xs opacity-75">(For Demo Use: 1234)</span>
                </div>
                <div className="space-y-1">
                   <label className="text-sm font-medium">Enter OTP</label>
                   <div className="relative">
                      <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <Input 
                        placeholder="0000" 
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                        className="pl-9 font-mono tracking-widest text-lg"
                        maxLength={4}
                      />
                   </div>
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
                <Button className="w-full" type="submit" isLoading={loading}>
                  Verify & Login
                </Button>
                <button 
                  type="button" 
                  onClick={() => setStep('PHONE')} 
                  className="w-full text-center text-sm text-slate-500 hover:text-slate-800"
                >
                  Change Phone Number
                </button>
              </form>
            )}
          
          <div className="mt-6 border-t border-slate-100 pt-6">
            <p className="text-center text-sm text-slate-500 mb-3">Don't have an account?</p>
            <Button variant="outline" className="w-full" onClick={() => onNavigate('register')}>
              Create New Account
            </Button>
          </div>
          
          <div className="mt-8 p-4 bg-slate-50 rounded text-xs text-slate-500">
            <p className="font-semibold mb-1">Demo Credentials (Doctors):</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Dr. Sarah: 1234567890</li>
            </ul>
            <p className="mt-2 text-emerald-600 font-medium">Login saves a link to your WhatsApp for one-click access next time!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};