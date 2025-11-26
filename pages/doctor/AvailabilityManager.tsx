import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/mockStore';
import { WeeklySchedule, ScheduleLocation } from '../../types';
import { Card, CardContent, CardHeader, CardTitle, Button, Input } from '../../components/UIComponents';
import { Power, X, CalendarCheck, MapPin, Plus, Copy, Clock, Trash2 } from 'lucide-react';

export const AvailabilityManager: React.FC = () => {
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [schedule, setSchedule] = useState<WeeklySchedule>({});
  const [unavailableDates, setUnavailableDates] = useState<string[]>([]);
  
  // UI State
  const [selectedDay, setSelectedDay] = useState<number>(1); // 0=Sun, 1=Mon...
  const [newDateOff, setNewDateOff] = useState('');
  const [saving, setSaving] = useState(false);

  // Quick Add State
  const [startGenTime, setStartGenTime] = useState('09:00');
  const [endGenTime, setEndGenTime] = useState('17:00');
  const [intervalGen, setIntervalGen] = useState(60); // mins

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        const profile = await api.getDoctorById(user.id);
        if (profile) {
          setIsAvailable(profile.isAvailable);
          setUnavailableDates(profile.unavailableDates || []);
          // Ensure we have a valid object, even if empty
          setSchedule(profile.weeklySchedule || {});
        }
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleGlobalToggle = async () => {
    // Only toggle the boolean, keep schedule
    setSaving(true);
    await api.updateDoctorAvailability(user!.id, !isAvailable, unavailableDates, []);
    setIsAvailable(!isAvailable);
    setSaving(false);
  };

  const handleSaveSchedule = async (newSchedule: WeeklySchedule, newDatesOff: string[]) => {
    if (!user) return;
    setSaving(true);
    await api.updateDoctorSchedule(user.id, newSchedule, newDatesOff);
    setSchedule(newSchedule);
    setUnavailableDates(newDatesOff);
    setSaving(false);
  };

  // --- Day/Location Logic ---

  const addLocationToDay = (dayIndex: number) => {
    const newSchedule = { ...schedule };
    if (!newSchedule[dayIndex]) newSchedule[dayIndex] = [];
    
    newSchedule[dayIndex].push({
      clinicName: user?.location || 'New Clinic', // Default to profile location or generic
      slots: []
    });
    setSchedule(newSchedule);
  };

  const removeLocation = (dayIndex: number, locIndex: number) => {
    const newSchedule = { ...schedule };
    if (newSchedule[dayIndex]) {
        newSchedule[dayIndex] = newSchedule[dayIndex].filter((_, i) => i !== locIndex);
        if (newSchedule[dayIndex].length === 0) delete newSchedule[dayIndex];
    }
    setSchedule(newSchedule);
  };

  const updateLocationName = (dayIndex: number, locIndex: number, name: string) => {
    const newSchedule = { ...schedule };
    if (newSchedule[dayIndex] && newSchedule[dayIndex][locIndex]) {
        newSchedule[dayIndex][locIndex].clinicName = name;
    }
    setSchedule(newSchedule);
  };

  const addSlot = (dayIndex: number, locIndex: number, time: string) => {
     if(!time) return;
     const newSchedule = { ...schedule };
     const currentSlots = newSchedule[dayIndex][locIndex].slots;
     if(!currentSlots.includes(time)) {
         newSchedule[dayIndex][locIndex].slots = [...currentSlots, time].sort();
     }
     setSchedule(newSchedule);
  };

  const removeSlot = (dayIndex: number, locIndex: number, time: string) => {
    const newSchedule = { ...schedule };
    newSchedule[dayIndex][locIndex].slots = newSchedule[dayIndex][locIndex].slots.filter(s => s !== time);
    setSchedule(newSchedule);
  };

  const generateSlotsForLocation = (dayIndex: number, locIndex: number) => {
     // Generate slots from start to end with interval
     const slots: string[] = [];
     let current = new Date(`2000-01-01T${startGenTime}`);
     const end = new Date(`2000-01-01T${endGenTime}`);
     
     while (current < end) {
        const timeStr = current.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });
        slots.push(timeStr);
        current.setMinutes(current.getMinutes() + Number(intervalGen));
     }

     const newSchedule = { ...schedule };
     newSchedule[dayIndex][locIndex].slots = Array.from(new Set([...newSchedule[dayIndex][locIndex].slots, ...slots])).sort();
     setSchedule(newSchedule);
  };

  const copyDayToAll = (sourceDayIndex: number) => {
     if(window.confirm(`Are you sure you want to copy ${DAYS[sourceDayIndex]}'s schedule to ALL other days? This will overwrite existing slots.`)) {
         const newSchedule = { ...schedule };
         const sourceConfig = newSchedule[sourceDayIndex];
         
         // Deep copy to avoid reference issues
         for(let i=0; i<7; i++) {
             if (i !== sourceDayIndex) {
                 if (sourceConfig) {
                    newSchedule[i] = JSON.parse(JSON.stringify(sourceConfig));
                 } else {
                    delete newSchedule[i];
                 }
             }
         }
         setSchedule(newSchedule);
         // Auto-save when copying
         handleSaveSchedule(newSchedule, unavailableDates);
     }
  };

  // --- Date Off Logic ---

  const handleAddDateOff = () => {
    if (!newDateOff || unavailableDates.includes(newDateOff)) return;
    const newDates = [...unavailableDates, newDateOff];
    setUnavailableDates(newDates);
    handleSaveSchedule(schedule, newDates);
    setNewDateOff('');
  };

  const handleRemoveDateOff = (dateToRemove: string) => {
    const newDates = unavailableDates.filter(d => d !== dateToRemove);
    setUnavailableDates(newDates);
    handleSaveSchedule(schedule, newDates);
  };

  if (loading) return <div className="p-8 text-center text-slate-500">Loading settings...</div>;

  const currentDaySchedule = schedule[selectedDay] || [];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h1 className="text-2xl font-bold text-slate-900">Availability Management</h1>
            <p className="text-slate-500">Configure recurring weekly slots and locations.</p>
         </div>
         <div className="flex items-center gap-3 bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
             <div className={`w-3 h-3 rounded-full ${isAvailable ? 'bg-green-500' : 'bg-red-500'}`}></div>
             <span className="text-sm font-medium">{isAvailable ? 'You are Online' : 'You are Offline'}</span>
             <Button size="sm" variant={isAvailable ? 'destructive' : 'primary'} onClick={handleGlobalToggle}>
                {isAvailable ? 'Go Offline' : 'Go Online'}
             </Button>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT: Schedule Editor */}
          <div className="lg:col-span-2 space-y-6">
              <Card>
                  <CardHeader>
                      <CardTitle>Weekly Schedule</CardTitle>
                      {/* Day Tabs */}
                      <div className="flex overflow-x-auto pb-2 gap-1 mt-4 scrollbar-hide">
                          {DAYS.map((day, idx) => (
                              <button
                                key={day}
                                onClick={() => setSelectedDay(idx)}
                                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                                    selectedDay === idx 
                                    ? 'bg-primary-600 text-white shadow-md' 
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {day.slice(0, 3)}
                                {schedule[idx] && schedule[idx].length > 0 && <span className="ml-1 text-[10px] opacity-75">●</span>}
                              </button>
                          ))}
                      </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                      <div className="flex items-center justify-between">
                          <h3 className="font-bold text-lg text-slate-800">{DAYS[selectedDay]}</h3>
                          <div className="flex gap-2">
                             <Button size="sm" variant="outline" onClick={() => copyDayToAll(selectedDay)} title="Copy this day to all others">
                                <Copy size={14} className="mr-2"/> Copy to All
                             </Button>
                             <Button size="sm" onClick={() => addLocationToDay(selectedDay)}>
                                <Plus size={16} className="mr-2"/> Add Location
                             </Button>
                          </div>
                      </div>

                      {currentDaySchedule.length === 0 ? (
                          <div className="py-12 text-center border-2 border-dashed border-slate-200 rounded-lg bg-slate-50">
                              <CalendarCheck className="mx-auto h-12 w-12 text-slate-300 mb-2" />
                              <p className="text-slate-500">No slots configured for {DAYS[selectedDay]}.</p>
                              <Button variant="outline" size="sm" className="mt-4" onClick={() => addLocationToDay(selectedDay)}>
                                  Start Adding Slots
                              </Button>
                          </div>
                      ) : (
                          <div className="space-y-6">
                              {currentDaySchedule.map((loc, locIndex) => (
                                  <div key={locIndex} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm relative group">
                                      {/* Location Header */}
                                      <div className="flex items-center gap-3 mb-4">
                                          <div className="p-2 bg-primary-50 text-primary-600 rounded-lg">
                                              <MapPin size={20} />
                                          </div>
                                          <div className="flex-1">
                                              <label className="text-xs text-slate-400 font-bold uppercase">Clinic / Location Name</label>
                                              <input 
                                                  className="block w-full text-sm font-bold text-slate-900 border-b border-transparent focus:border-primary-500 focus:outline-none hover:border-slate-300 bg-transparent transition-colors"
                                                  value={loc.clinicName}
                                                  onChange={(e) => updateLocationName(selectedDay, locIndex, e.target.value)}
                                                  placeholder="e.g. City Hospital"
                                              />
                                          </div>
                                          <button 
                                            onClick={() => removeLocation(selectedDay, locIndex)}
                                            className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                          >
                                              <Trash2 size={18} />
                                          </button>
                                      </div>

                                      {/* Slots Area */}
                                      <div className="bg-slate-50 rounded-lg p-3">
                                          <div className="flex flex-wrap gap-2 mb-3">
                                              {loc.slots.length > 0 ? loc.slots.map(slot => (
                                                  <div key={slot} className="flex items-center gap-1 bg-white border border-slate-200 px-2 py-1 rounded text-sm text-slate-700 shadow-sm group/slot">
                                                      {slot}
                                                      <button 
                                                        onClick={() => removeSlot(selectedDay, locIndex, slot)}
                                                        className="text-slate-400 hover:text-red-500 ml-1"
                                                      >
                                                          <X size={12} />
                                                      </button>
                                                  </div>
                                              )) : (
                                                  <span className="text-sm text-slate-400 italic">No time slots added.</span>
                                              )}
                                          </div>
                                          
                                          {/* Slot Generator / Adder */}
                                          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 mt-2">
                                              <Clock size={14} className="text-slate-400"/>
                                              <span className="text-xs font-semibold text-slate-500">Quick Add:</span>
                                              <input type="time" className="text-xs p-1 rounded border border-slate-200" value={startGenTime} onChange={e => setStartGenTime(e.target.value)}/>
                                              <span className="text-xs text-slate-400">to</span>
                                              <input type="time" className="text-xs p-1 rounded border border-slate-200" value={endGenTime} onChange={e => setEndGenTime(e.target.value)}/>
                                              <select className="text-xs p-1 rounded border border-slate-200" value={intervalGen} onChange={e => setIntervalGen(Number(e.target.value))}>
                                                  <option value="15">15m</option>
                                                  <option value="30">30m</option>
                                                  <option value="60">1h</option>
                                              </select>
                                              <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => generateSlotsForLocation(selectedDay, locIndex)}>Generate</Button>
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      )}

                      <div className="pt-4 border-t border-slate-100 flex justify-end">
                         <Button size="lg" onClick={() => handleSaveSchedule(schedule, unavailableDates)} isLoading={saving}>
                            Save Changes
                         </Button>
                      </div>
                  </CardContent>
              </Card>
          </div>

          {/* RIGHT: Time Off */}
          <div className="space-y-6">
              <Card>
                  <CardHeader>
                      <CardTitle className="text-orange-600">Time Off / Holidays</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-sm text-slate-500 mb-4">
                        Override your weekly schedule for specific dates (e.g. Vacation, Public Holidays).
                      </p>
                      
                      <div className="flex gap-2 mb-4">
                          <input 
                            type="date" 
                            className="flex-1 h-9 rounded-md border border-slate-300 bg-white px-3 text-sm"
                            value={newDateOff}
                            onChange={(e) => setNewDateOff(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                          />
                          <Button size="sm" onClick={handleAddDateOff} disabled={!newDateOff}>Add</Button>
                      </div>

                      <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                          {unavailableDates.length > 0 ? unavailableDates.sort().map(date => (
                              <div key={date} className="flex items-center justify-between p-2 bg-slate-50 border border-slate-100 rounded text-sm">
                                  <span>{new Date(date).toLocaleDateString()}</span>
                                  <button onClick={() => handleRemoveDateOff(date)} className="text-slate-400 hover:text-red-500">
                                      <X size={14}/>
                                  </button>
                              </div>
                          )) : (
                              <p className="text-xs text-slate-400 text-center py-4">No holidays added.</p>
                          )}
                      </div>
                  </CardContent>
              </Card>
          </div>
      </div>
    </div>
  );
};