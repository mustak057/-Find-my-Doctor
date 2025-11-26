import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/mockStore';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '../../components/UIComponents';
import { User, Activity, AtSign, Phone, Smartphone } from 'lucide-react';

export const PatientProfileSettings: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    age: 0,
    bloodGroup: '',
  });

  const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const profile = await api.getPatientById(user.id);
        if (profile) {
          setFormData({
            name: profile.name,
            age: profile.age || 0,
            bloodGroup: profile.bloodGroup || '',
          });
        }
      }
    };
    fetchProfile();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!user) return;
    setLoading(true);
    setSuccess('');
    
    try {
        await api.updatePatientProfile(user.id, {
            name: formData.name,
            age: Number(formData.age),
            bloodGroup: formData.bloodGroup,
        });
        setSuccess('Profile updated successfully!');
        setTimeout(() => setSuccess(''), 3000);

    } catch (error) {
        console.error(error);
        alert('Failed to update profile');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
         <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
         <p className="text-slate-500">View and update your personal information.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
            <CardHeader>
                <CardTitle>Personal Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                
                {/* Profile Header */}
                <div className="flex items-center gap-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-2xl">
                        {user?.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p className="text-lg font-bold text-slate-900">{user?.name}</p>
                        <div className="flex items-center gap-4 mt-1">
                            <span className="flex items-center gap-1.5 text-xs font-mono bg-white px-2 py-1 rounded border border-slate-200 text-slate-600">
                                <AtSign size={12} className="text-primary-500"/>
                                {user?.username}
                            </span>
                            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                                <Smartphone size={12}/>
                                {user?.phone}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <Input 
                        label="Full Name" 
                        value={formData.name} 
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                            label="Age (Years)" 
                            type="number"
                            value={formData.age} 
                            onChange={e => setFormData({...formData, age: Number(e.target.value)})}
                        />
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Blood Group</label>
                            <div className="relative">
                                <Activity className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <select 
                                    className="flex h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    value={formData.bloodGroup}
                                    onChange={e => setFormData({...formData, bloodGroup: e.target.value})}
                                >
                                    <option value="">Select Blood Group</option>
                                    {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {success && (
                    <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm font-medium border border-green-200">
                        {success}
                    </div>
                )}
                
                <div className="flex justify-end pt-2">
                    <Button type="submit" size="lg" isLoading={loading}>Update Profile</Button>
                </div>
            </CardContent>
        </Card>
      </form>
    </div>
  );
};