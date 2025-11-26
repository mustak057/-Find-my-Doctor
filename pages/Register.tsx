import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Button, Input, Card, CardContent, CardHeader, CardTitle } from '../components/UIComponents';
import { ArrowRight, Lock, Smartphone } from 'lucide-react';

export const Register: React.FC<{ onNavigate: (p: string) => void }> = ({ onNavigate }) => {
  const { requestOTP, registerWithOTP } = useAuth();
  const [role, setRole] = useState<UserRole>(UserRole.PATIENT);
  const [step, setStep] = useState<'DETAILS' | 'OTP'>('DETAILS');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otp, setOtp] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    phone: ''
  });

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await requestOTP(formData.phone);
      setStep('OTP');
    } catch (err) {
      setError('Could not send OTP. Phone number might be invalid.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userData: any = {
        name: formData.name,
        phone: formData.phone,
        role: role,
      };

      await registerWithOTP(userData, otp);
      // AuthContext updates, App redirects
    } catch (err: any) {
      setError(err.message || 'Verification failed');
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
          <CardTitle className="text-center text-2xl">Create Account</CardTitle>
          <p className="text-center text-slate-500 text-sm">Verify via WhatsApp to get started</p>
        </CardHeader>
        <CardContent>
          {step === 'DETAILS' ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg mb-6">
                <button 
                  type="button" 
                  onClick={() => setRole(UserRole.PATIENT)}
                  className={`text-sm font-medium py-2 rounded-md transition-all ${role === UserRole.PATIENT ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                >
                  Patient
                </button>
                <button 
                  type="button" 
                  onClick={() => setRole(UserRole.DOCTOR)}
                  className={`text-sm font-medium py-2 rounded-md transition-all ${role === UserRole.DOCTOR ? 'bg-white shadow text-slate-900' : 'text-slate-500'}`}
                >
                  Doctor
                </button>
              </div>

              <Input 
                label="Full Name" 
                placeholder="John Doe" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                required
              />
              <div className="space-y-1">
                <label className="text-sm font-medium">WhatsApp Number</label>
                <div className="relative">
                   <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                   <Input 
                    placeholder="1234567890" 
                    type="tel" 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    required
                    className="pl-9 font-mono"
                   />
                </div>
              </div>

              {role === UserRole.DOCTOR && (
                <div className="p-3 bg-blue-50 text-blue-800 text-xs rounded-lg">
                  You can set your Specialization, Experience, and Clinic details in your Profile Settings after logging in.
                </div>
              )}

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button className="w-full" type="submit" isLoading={loading}>
                Send WhatsApp OTP <ArrowRight className="ml-2 h-4 w-4"/>
              </Button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="p-4 bg-primary-50 rounded-lg text-sm text-primary-800 mb-4">
                Enter the code sent to <b>{formData.phone}</b> to verify your account.
                <br/>
                <span className="text-xs opacity-75">(Demo: 1234)</span>
              </div>

              <div className="space-y-1">
                   <label className="text-sm font-medium">Verification Code</label>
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
                Verify & Create Account
              </Button>
               <button 
                  type="button" 
                  onClick={() => setStep('DETAILS')} 
                  className="w-full text-center text-sm text-slate-500 hover:text-slate-800"
                >
                  Edit Details
                </button>
            </form>
          )}

          <div className="mt-6 border-t border-slate-100 pt-6">
             <p className="text-center text-sm text-slate-500 mb-3">Already registered?</p>
             <button type="button" onClick={() => onNavigate('login')} className="w-full text-center text-primary-600 font-medium hover:underline">Log In</button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};