import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/mockStore';
import { DoctorProfile } from '../../types';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '../../components/UIComponents';
import { User, Stethoscope, Award, MapPin, DollarSign, Clock, AtSign, ArrowRight } from 'lucide-react';

export const ProfileSettings: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    degree: '',
    experience: 0,
    location: '',
    fees: 0,
    bio: ''
  });

  const DEGREES = ['MBBS', 'MD', 'BDS', 'BAMS', 'BHMS', 'MS', 'DNB', 'Other'];
  const EXPERIENCE_LEVELS = [
    { value: 0, label: 'Fresher / < 1 Year' },
    { value: 1, label: '1 Year' },
    { value: 2, label: '2 Years' },
    { value: 3, label: '3 Years' },
    { value: 4, label: '4 Years' },
    { value: 5, label: '5+ Years' },
    { value: 10, label: '10+ Years' },
    { value: 20, label: '20+ Years' }
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const profile = await api.getDoctorById(user.id);
        if (profile) {
          setFormData({
            name: profile.name,
            specialization: profile.specialization,
            degree: profile.degree,
            experience: profile.experience,
            location: profile.location,
            fees: profile.fees,
            bio: profile.bio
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
        await api.updateDoctorProfile(user.id, {
            name: formData.name,
            specialization: formData.specialization,
            degree: formData.degree,
            experience: Number(formData.experience),
            location: formData.location,
            fees: Number(formData.fees),
            bio: formData.bio
        });
        setSuccess('Profile updated successfully!');
        
        // Hide success message after 3 seconds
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
      <div className="flex items-center justify-between">
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
           <p className="text-slate-500">Manage your public profile and professional details.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
            <CardHeader>
                <CardTitle>Professional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                
                {/* Basic Info */}
                <div className="space-y-4">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="h-20 w-20 rounded-full bg-slate-200 overflow-hidden">
                             <img src={user?.avatar || `https://picsum.photos/200/200?u=${user?.id}`} alt="Profile" className="w-full h-full object-cover"/>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-slate-500">Profile Picture</p>
                            <p className="text-xs text-slate-400">Synced with gravatar or random generation.</p>
                            
                            <div className="mt-2 flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-md w-fit">
                               <AtSign size={14} className="text-primary-500"/>
                               <span className="text-sm font-mono text-slate-700">{user?.username || '@unknown'}</span>
                            </div>
                        </div>
                    </div>

                    <Input 
                        label="Display Name" 
                        value={formData.name} 
                        onChange={e => setFormData({...formData, name: e.target.value})}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input 
                            label="Specialization" 
                            value={formData.specialization} 
                            onChange={e => setFormData({...formData, specialization: e.target.value})}
                            placeholder="e.g. Cardiologist"
                        />
                         <div className="space-y-1">
                            <label className="text-sm font-medium">Degree</label>
                            <div className="relative">
                                <Award className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <select 
                                    className="flex h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    value={formData.degree}
                                    onChange={e => setFormData({...formData, degree: e.target.value})}
                                >
                                    <option value="" disabled>Select Degree</option>
                                    {DEGREES.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div className="space-y-1">
                            <label className="text-sm font-medium">Experience</label>
                            <div className="relative">
                                <Stethoscope className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <select 
                                    className="flex h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    value={formData.experience}
                                    onChange={e => setFormData({...formData, experience: Number(e.target.value)})}
                                >
                                    {EXPERIENCE_LEVELS.map(exp => <option key={exp.value} value={exp.value}>{exp.label}</option>)}
                                </select>
                            </div>
                        </div>
                        
                        <div className="space-y-1">
                            <label className="text-sm font-medium">Consultation Fee ($)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <Input 
                                    type="number"
                                    className="pl-9"
                                    value={formData.fees}
                                    onChange={e => setFormData({...formData, fees: Number(e.target.value)})}
                                />
                            </div>
                        </div>
                    </div>

                     <div className="space-y-1">
                        <label className="text-sm font-medium">Primary Clinic Location / City</label>
                        <div className="relative">
                            <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                            <Input 
                                className="pl-9"
                                value={formData.location}
                                onChange={e => setFormData({...formData, location: e.target.value})}
                                placeholder="e.g. New York, NY"
                            />
                        </div>
                        <p className="text-xs text-slate-500">To add multiple practice locations with specific hours, use the <span className="font-semibold text-primary-600">Availability</span> tab.</p>
                    </div>
                </div>

                <div className="space-y-1 pt-4 border-t border-slate-100">
                    <label className="text-sm font-medium">Professional Bio</label>
                    <textarea 
                      className="flex w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[100px]"
                      placeholder="Tell patients about your expertise, background, and approach to care..."
                      value={formData.bio}
                      onChange={e => setFormData({...formData, bio: e.target.value})}
                    />
                </div>

                {success && (
                    <div className="p-3 bg-green-50 text-green-700 rounded-lg text-sm font-medium border border-green-200">
                        {success}
                    </div>
                )}
                
                <div className="flex justify-end pt-4">
                    <Button type="submit" size="lg" isLoading={loading}>Save Changes</Button>
                </div>
            </CardContent>
        </Card>
      </form>
    </div>
  );
};