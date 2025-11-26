import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/mockStore';
import { Appointment, AppointmentStatus } from '../../types';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button, Input } from '../../components/UIComponents';
import { Check, X, Clock, DollarSign, Users, Calendar as CalendarIcon, Smartphone, ChevronLeft, ChevronRight, List, Search, FileText, Upload, Stethoscope } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type ViewMode = 'list' | 'week' | 'month';

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  
  // Search State
  const [searchTerm, setSearchTerm] = useState('');

  // View State
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [currentDate, setCurrentDate] = useState(new Date());

  // Consultation Modal State
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [prescriptionNote, setPrescriptionNote] = useState('');
  const [savingPrescription, setSavingPrescription] = useState(false);

  const fetchData = async () => {
    if (user) {
      const data = await api.getAppointments(user.id, user.role);
      setAppointments(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      
      const freshProfile = await api.getDoctorById(user.id);
      if (freshProfile) {
        setIsAvailable(freshProfile.isAvailable);
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleStatusChange = async (id: string, status: AppointmentStatus, e?: React.MouseEvent) => {
    if(e) e.stopPropagation();
    await api.updateAppointmentStatus(id, status);
    fetchData();
    if(selectedAppointment && selectedAppointment.id === id) {
        setSelectedAppointment(prev => prev ? {...prev, status} : null);
    }
  };

  const handleOpenConsultation = (appt: Appointment) => {
    setSelectedAppointment(appt);
    setPrescriptionNote(appt.prescription || '');
  };

  const handleSavePrescription = async () => {
    if(!selectedAppointment) return;
    setSavingPrescription(true);
    await api.updateAppointmentPrescription(selectedAppointment.id, prescriptionNote);
    await fetchData();
    setSavingPrescription(false);
    alert('Prescription details saved!');
  };

  // Filter Logic
  const filteredAppointments = appointments.filter(a => 
    a.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (a.patientUsername && a.patientUsername.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // --- Calendar Logic ---
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const renderMonthView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days = [];

    // Empty cells for offset
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 border border-slate-100 bg-slate-50/50"></div>);
    }

    // Day cells
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayAppointments = filteredAppointments.filter(a => a.date === dateStr);
      const isToday = new Date().toISOString().split('T')[0] === dateStr;
      
      days.push(
        <div key={d} className={`h-24 border border-slate-100 p-2 relative ${isToday ? 'bg-blue-50' : 'bg-white'}`}>
          <span className={`text-sm font-medium ${isToday ? 'text-blue-600' : 'text-slate-700'}`}>{d}</span>
          <div className="mt-1 space-y-1 overflow-y-auto max-h-[4.5rem]">
             {dayAppointments.map(appt => (
               <button 
                key={appt.id} 
                onClick={() => handleOpenConsultation(appt)}
                className={`w-full text-left text-[10px] px-1 py-0.5 rounded truncate ${
                 appt.status === AppointmentStatus.CONFIRMED ? 'bg-green-100 text-green-700' : 
                 appt.status === AppointmentStatus.PENDING ? 'bg-orange-100 text-orange-700' : 
                 'bg-slate-100 text-slate-500'
               }`}>
                 {appt.time} - {appt.patientName}
               </button>
             ))}
          </div>
        </div>
      );
    }

    return (
      <div className="mt-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-lg">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date(year, month - 1, 1))}><ChevronLeft size={16}/></Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date(year, month + 1, 1))}><ChevronRight size={16}/></Button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden text-center text-xs font-semibold text-slate-500">
           {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
             <div key={d} className="bg-slate-50 py-2">{d}</div>
           ))}
        </div>
        <div className="grid grid-cols-7 gap-px bg-slate-200 border-x border-b border-slate-200 rounded-b-lg overflow-hidden">
          {days}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    // Get start of week (Sunday)
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    
    const weekDays = [];
    for(let i=0; i<7; i++) {
       const d = new Date(startOfWeek);
       d.setDate(startOfWeek.getDate() + i);
       const dateStr = d.toISOString().split('T')[0];
       const dayAppointments = filteredAppointments.filter(a => a.date === dateStr).sort((a,b) => a.time.localeCompare(b.time));
       const isToday = new Date().toISOString().split('T')[0] === dateStr;

       weekDays.push(
         <div key={i} className={`flex-1 min-w-[120px] border-r border-slate-100 last:border-r-0 ${isToday ? 'bg-blue-50/30' : ''}`}>
            <div className={`p-3 text-center border-b border-slate-100 ${isToday ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-600'}`}>
               <p className="text-xs uppercase font-bold">{d.toLocaleDateString('en-US', { weekday: 'short' })}</p>
               <p className="text-lg font-bold">{d.getDate()}</p>
            </div>
            <div className="p-2 space-y-2 min-h-[300px]">
               {dayAppointments.length > 0 ? dayAppointments.map(appt => (
                 <div 
                    key={appt.id} 
                    onClick={() => handleOpenConsultation(appt)}
                    className="p-2 bg-white border border-slate-200 rounded shadow-sm text-xs cursor-pointer hover:border-primary-500 transition-colors"
                 >
                    <div className="font-bold text-slate-800">{appt.time}</div>
                    <div className="truncate">{appt.patientName}</div>
                    <div className="text-[10px] text-slate-400">{appt.patientUsername}</div>
                    <Badge variant={appt.status === 'CONFIRMED' ? 'success' : 'default'} className="mt-1 scale-90 origin-left">{appt.status}</Badge>
                 </div>
               )) : (
                 <p className="text-center text-slate-400 text-xs py-4">-</p>
               )}
            </div>
         </div>
       );
    }

    return (
      <div className="mt-4 overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
           <h3 className="font-bold text-lg">Week of {startOfWeek.toLocaleDateString()}</h3>
           <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => {
              const d = new Date(currentDate);
              d.setDate(d.getDate() - 7);
              setCurrentDate(d);
            }}><ChevronLeft size={16}/></Button>
            <Button variant="outline" size="sm" onClick={() => {
              const d = new Date(currentDate);
              d.setDate(d.getDate() + 7);
              setCurrentDate(d);
            }}><ChevronRight size={16}/></Button>
          </div>
        </div>
        <div className="flex border border-slate-200 rounded-lg overflow-hidden bg-white">
           {weekDays}
        </div>
      </div>
    );
  };

  const renderListView = () => {
    // Separate logic: If searching, show all matches. If not, prioritize today.
    let displayList = filteredAppointments;

    // Sort: Date (asc), then Time (asc)
    displayList.sort((a, b) => {
        if(a.date !== b.date) return new Date(a.date).getTime() - new Date(b.date).getTime();
        return a.time.localeCompare(b.time);
    });

    const todayStr = new Date().toISOString().split('T')[0];
    const todaysAppts = displayList.filter(a => a.date === todayStr);
    const otherAppts = displayList.filter(a => a.date !== todayStr);

    return (
      <div className="space-y-6 mt-4">
        {displayList.length === 0 && <div className="text-center py-12 text-slate-500">No appointments found.</div>}
        
        {/* Today's Section */}
        {todaysAppts.length > 0 && (
            <div>
                 <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                    Today ({todaysAppts.length})
                 </h4>
                 <div className="space-y-3">
                    {todaysAppts.map(appt => renderAppointmentCard(appt))}
                 </div>
            </div>
        )}

        {/* Upcoming Section */}
        {otherAppts.length > 0 && (
             <div>
                 <h4 className="font-bold text-slate-500 mb-3 mt-6">Upcoming & Past</h4>
                 <div className="space-y-3">
                    {otherAppts.map(appt => renderAppointmentCard(appt))}
                 </div>
            </div>
        )}
      </div>
    );
  };

  const renderAppointmentCard = (appt: Appointment) => (
    <div 
        key={appt.id} 
        onClick={() => handleOpenConsultation(appt)}
        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white border border-slate-200 rounded-lg gap-4 hover:border-primary-400 hover:shadow-sm transition-all cursor-pointer group"
    >
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-full bg-primary-50 flex items-center justify-center text-primary-700 font-bold shrink-0 text-lg group-hover:bg-primary-100 transition-colors">
          {appt.patientName.charAt(0)}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="font-bold text-slate-900">{appt.patientName}</p>
            <span className="text-xs px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded-md font-mono">{appt.patientUsername || 'Guest'}</span>
          </div>
          <div className="flex items-center text-sm text-slate-500 gap-3 flex-wrap mt-1">
              <div className="flex items-center gap-1">
                <CalendarIcon size={14} />
                <span>{appt.date}</span>
              </div>
              <div className="flex items-center gap-1 font-medium text-slate-700">
                <Clock size={14} />
                <span>{appt.time}</span>
              </div>
          </div>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        {appt.status === AppointmentStatus.PENDING && (
          <div className="flex gap-2">
             <Button size="sm" variant="outline" className="h-8 text-red-600 hover:bg-red-50" onClick={(e) => handleStatusChange(appt.id, AppointmentStatus.CANCELLED, e)}>
               Reject
             </Button>
             <Button size="sm" className="h-8 bg-green-600 hover:bg-green-700 text-white" onClick={(e) => handleStatusChange(appt.id, AppointmentStatus.CONFIRMED, e)}>
               Accept
             </Button>
          </div>
        )}
        <div className="flex flex-col items-end gap-1">
            <Badge variant={appt.status === 'CONFIRMED' ? 'success' : appt.status === 'CANCELLED' ? 'danger' : 'default'}>
                {appt.status}
            </Badge>
            {appt.prescription && <span className="text-[10px] text-primary-600 font-medium flex items-center gap-1"><FileText size={10}/> Notes Added</span>}
        </div>
        <ChevronRight size={18} className="text-slate-300 group-hover:text-primary-500"/>
      </div>
    </div>
  );

  // Stats
  const confirmed = appointments.filter(a => a.status === AppointmentStatus.CONFIRMED).length;
  const pending = appointments.filter(a => a.status === AppointmentStatus.PENDING).length;
  const earnings = confirmed * 150; // Mock calculation

  // Chart Data
  const chartData = [
    { name: 'Mon', patients: 4 },
    { name: 'Tue', patients: 3 },
    { name: 'Wed', patients: 6 },
    { name: 'Thu', patients: 4 },
    { name: 'Fri', patients: 8 },
    { name: 'Sat', patients: 2 },
    { name: 'Sun', patients: 0 },
  ];

  return (
    <div className="space-y-6 relative">
      {/* Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Manage appointments and patient consultations.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
             <div className="relative flex-1 md:w-80">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input 
                    placeholder="Search patient by Name or ID (@...)" 
                    className="pl-10 bg-white"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
             <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 rounded-lg shadow-sm">
                <span className={`h-2.5 w-2.5 rounded-full ${isAvailable ? 'bg-green-500' : 'bg-red-500'}`}></span>
                <span className="text-sm font-medium text-slate-600 hidden md:inline">{isAvailable ? 'Online' : 'Offline'}</span>
            </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Pending</p>
              <h3 className="text-2xl font-bold text-slate-900">{pending}</h3>
            </div>
            <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
              <Clock size={20} />
            </div>
          </CardContent>
        </Card>
        <Card>
           <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Confirmed</p>
              <h3 className="text-2xl font-bold text-slate-900">{confirmed}</h3>
            </div>
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <Check size={20} />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Patients</p>
              <h3 className="text-2xl font-bold text-slate-900">1,204</h3>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Users size={20} />
            </div>
          </CardContent>
        </Card>
        <Card>
           <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Revenue</p>
              <h3 className="text-2xl font-bold text-slate-900">${earnings}</h3>
            </div>
            <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              <DollarSign size={20} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div className="lg:col-span-2 space-y-6">
          {/* Appointments View */}
          <Card className="min-h-[500px]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle>Appointments</CardTitle>
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow text-primary-600' : 'text-slate-500 hover:text-slate-700'}`} title="List View"><List size={16} /></button>
                <button onClick={() => setViewMode('week')} className={`p-1.5 rounded-md transition-all ${viewMode === 'week' ? 'bg-white shadow text-primary-600' : 'text-slate-500 hover:text-slate-700'}`} title="Week View"><Clock size={16} /></button>
                <button onClick={() => setViewMode('month')} className={`p-1.5 rounded-md transition-all ${viewMode === 'month' ? 'bg-white shadow text-primary-600' : 'text-slate-500 hover:text-slate-700'}`} title="Month View"><CalendarIcon size={16} /></button>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                 <div className="text-center py-8 text-slate-500">Loading appointments...</div>
              ) : (
                <>
                  {viewMode === 'list' && renderListView()}
                  {viewMode === 'week' && renderWeekView()}
                  {viewMode === 'month' && renderMonthView()}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Analytics Chart */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Visits</CardTitle>
            </CardHeader>
            <CardContent className="h-64">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} />
                    <Bar dataKey="patients" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  </BarChart>
               </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CONSULTATION MODAL */}
      {selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
              <div className="p-6 border-b border-slate-100 flex items-start justify-between">
                 <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xl">
                        {selectedAppointment.patientName.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">{selectedAppointment.patientName}</h2>
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                             <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-mono">{selectedAppointment.patientUsername || '@user'}</span>
                             <span>•</span>
                             <span className="flex items-center gap-1"><Smartphone size={12}/> {selectedAppointment.patientPhone}</span>
                        </div>
                    </div>
                 </div>
                 <button onClick={() => setSelectedAppointment(null)} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                    <X size={24} />
                 </button>
              </div>
              
              <div className="p-6 space-y-6">
                 {/* Appointment Details */}
                 <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                    <div>
                        <p className="text-xs text-slate-500 font-medium uppercase">Date</p>
                        <p className="font-semibold text-slate-900">{selectedAppointment.date}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 font-medium uppercase">Time</p>
                        <p className="font-semibold text-slate-900 flex items-center gap-2">
                            <Clock size={16} className="text-primary-500"/>
                            {selectedAppointment.time}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-500 font-medium uppercase">Status</p>
                        <Badge variant={selectedAppointment.status === 'CONFIRMED' ? 'success' : selectedAppointment.status === 'CANCELLED' ? 'danger' : 'default'} className="mt-1">
                            {selectedAppointment.status}
                        </Badge>
                    </div>
                 </div>

                 {/* Prescription / Notes Area */}
                 <div>
                    <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <Stethoscope size={20} className="text-primary-600"/>
                        Consultation & Prescription
                    </h3>
                    <textarea 
                        className="w-full h-40 p-4 rounded-lg border border-slate-300 focus:ring-2 focus:ring-primary-500 focus:outline-none resize-none text-sm leading-relaxed"
                        placeholder="Type clinical notes, diagnosis, and medicine details here..."
                        value={prescriptionNote}
                        onChange={(e) => setPrescriptionNote(e.target.value)}
                    ></textarea>
                    
                    <div className="flex items-center justify-between mt-3">
                         <Button variant="outline" size="sm" className="gap-2 text-slate-600">
                             <Upload size={16}/> Upload Report/Photo
                         </Button>
                         <Button onClick={handleSavePrescription} isLoading={savingPrescription} className="gap-2">
                             <Check size={16}/> Save Notes
                         </Button>
                    </div>
                 </div>

                 {/* Actions Footer */}
                 <div className="pt-6 border-t border-slate-100 flex justify-end gap-3">
                     {selectedAppointment.status === AppointmentStatus.PENDING && (
                         <Button variant="outline" className="text-red-600 hover:bg-red-50" onClick={() => handleStatusChange(selectedAppointment.id, AppointmentStatus.CANCELLED)}>
                             Reject Appointment
                         </Button>
                     )}
                     {selectedAppointment.status === AppointmentStatus.PENDING && (
                         <Button className="bg-green-600 hover:bg-green-700" onClick={() => handleStatusChange(selectedAppointment.id, AppointmentStatus.CONFIRMED)}>
                             Accept Appointment
                         </Button>
                     )}
                     {selectedAppointment.status === AppointmentStatus.CONFIRMED && (
                         <Button className="bg-slate-900 hover:bg-slate-800" onClick={() => handleStatusChange(selectedAppointment.id, AppointmentStatus.COMPLETED)}>
                             Mark as Completed
                         </Button>
                     )}
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};