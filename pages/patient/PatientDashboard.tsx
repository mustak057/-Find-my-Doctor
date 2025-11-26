import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/mockStore';
import { DoctorProfile, Appointment, UserRole, AppointmentStatus, Review } from '../../types';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button, Input } from '../../components/UIComponents';
import { Search, MapPin, Star, Calendar, Clock, AlertCircle, Smartphone, XCircle, User, Award, CheckCircle } from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Booking State
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null);
  const [doctorSchedule, setDoctorSchedule] = useState<Appointment[]>([]); 
  const [doctorReviews, setDoctorReviews] = useState<Review[]>([]);
  
  const [bookingDate, setBookingDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  
  const [isBooking, setIsBooking] = useState(false);

  // Review State
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  
  const refreshData = async () => {
    if (user) {
      const appts = await api.getAppointments(user.id, user.role);
      setAppointments(appts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    }
  };

  useEffect(() => {
    const loadData = async () => {
      const docs = await api.getDoctors();
      setDoctors(docs);
      await refreshData();
    };
    loadData();
  }, [user]);

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      if (selectedDoctor) {
        const schedule = await api.getAppointments(selectedDoctor.id, UserRole.DOCTOR);
        setDoctorSchedule(schedule);
        const reviews = await api.getReviews(selectedDoctor.id);
        setDoctorReviews(reviews);
        // Reset booking state
        setBookingDate('');
        setSelectedTimeSlot('');
        setSelectedLocation('');
      }
    };
    fetchDoctorDetails();
  }, [selectedDoctor]);

  const filteredDoctors = doctors.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.specialization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleBook = async () => {
    if (!selectedDoctor || !bookingDate || !selectedTimeSlot || !user) return;
    setIsBooking(true);
    try {
      await api.createAppointment({
        doctorId: selectedDoctor.id,
        patientId: user.id,
        patientPhone: user.phone,
        doctorName: selectedDoctor.name,
        patientName: user.name,
        date: bookingDate,
        time: selectedTimeSlot,
        location: selectedLocation
      });
      
      await refreshData();
      
      setSelectedDoctor(null); 
      alert('Appointment booked successfully! You will receive a WhatsApp reminder 1 hour before.');
    } catch (error) {
      console.error(error);
      alert('Failed to book appointment. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    if (window.confirm('Are you sure you want to cancel this appointment? This action cannot be undone.')) {
      try {
        await api.updateAppointmentStatus(appointmentId, AppointmentStatus.CANCELLED);
        await refreshData();
      } catch (error) {
        console.error('Error cancelling appointment:', error);
      }
    }
  };

  const handleSubmitReview = async () => {
    if (!user || !selectedDoctor || reviewRating === 0) return;
    setIsSubmittingReview(true);
    try {
        await api.addReview({
            doctorId: selectedDoctor.id,
            patientId: user.id,
            patientName: user.name,
            rating: reviewRating,
            comment: reviewComment
        });
        const reviews = await api.getReviews(selectedDoctor.id);
        setDoctorReviews(reviews);
        setReviewRating(0);
        setReviewComment('');
        
        const docs = await api.getDoctors();
        setDoctors(docs);
        const updatedDoc = docs.find(d => d.id === selectedDoctor.id);
        if (updatedDoc) setSelectedDoctor(updatedDoc);

        alert('Thank you for your review!');
    } catch (e) {
        alert('Failed to submit review');
    } finally {
        setIsSubmittingReview(false);
    }
  };

  const isSlotBooked = (dateStr: string, timeStr: string) => {
    return doctorSchedule.some(appt => 
      appt.date === dateStr && 
      appt.time === timeStr && 
      appt.status !== AppointmentStatus.CANCELLED
    );
  };

  // --- Logic for Location-Based Slots ---
  const getDaySchedule = () => {
      if (!selectedDoctor || !bookingDate) return [];
      
      // 1. Check Global Holidays
      if (selectedDoctor.unavailableDates.includes(bookingDate)) return [];

      // 2. Get Day Index (0-6)
      // Note: "YYYY-MM-DD" parsing to Date might have timezone issues if not handled carefully.
      // Using simple string split to be safe with local dates constructed in UI
      const parts = bookingDate.split('-');
      const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      const dayIndex = d.getDay();

      const weeklySchedule = selectedDoctor.weeklySchedule || {};
      return weeklySchedule[dayIndex] || [];
  };

  const daySchedule = getDaySchedule();

  if (selectedDoctor) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Button variant="ghost" onClick={() => setSelectedDoctor(null)} className="mb-4">← Back to Doctors</Button>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <div className="lg:col-span-2 space-y-6">
                <Card>
                <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row items-start gap-6">
                        <img src={selectedDoctor.avatar} alt={selectedDoctor.name} className="w-24 h-24 rounded-lg object-cover bg-slate-200" />
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">{selectedDoctor.name}</h2>
                            <p className="text-xs text-primary-600 font-bold mb-2">{selectedDoctor.username}</p>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="text-primary-600 font-bold bg-primary-50 px-2 py-0.5 rounded text-sm">{selectedDoctor.specialization}</span>
                                <span className="text-slate-500 text-sm border-l border-slate-300 pl-2">{selectedDoctor.degree}</span>
                            </div>
                            <div className="flex items-center gap-4 mt-3 text-slate-500 text-sm">
                                <span className="flex items-center gap-1"><Award size={14} /> {selectedDoctor.experience === 0 ? 'Fresher' : `${selectedDoctor.experience}+ Years Exp.`}</span>
                                <span className="flex items-center gap-1"><MapPin size={14} /> {selectedDoctor.location}</span>
                            </div>
                            <div className="flex items-center gap-1 mt-2">
                                <Star size={16} className="text-yellow-400 fill-current" /> 
                                <span className="font-bold text-slate-900">{selectedDoctor.rating || 'New'}</span>
                                <span className="text-slate-400 text-xs">({doctorReviews.length} reviews)</span>
                            </div>
                            {!selectedDoctor.isAvailable && (
                                <div className="mt-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                    Currently Not Accepting Appointments
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="mt-6">
                        <h4 className="font-semibold text-slate-900 mb-2">About Doctor</h4>
                        <p className="text-slate-600 text-sm leading-relaxed">{selectedDoctor.bio || "No bio available."}</p>
                    </div>

                    <div className="mt-8 border-t border-slate-100 pt-6">
                    <h3 className="text-lg font-semibold mb-4">Book an Appointment</h3>
                    
                    {selectedDoctor.isAvailable ? (
                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">Select Date</label>
                                <input 
                                    type="date" 
                                    className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-primary-500 outline-none"
                                    min={new Date().toISOString().split('T')[0]}
                                    value={bookingDate}
                                    onChange={(e) => {
                                        setBookingDate(e.target.value);
                                        setSelectedTimeSlot('');
                                        setSelectedLocation('');
                                    }}
                                />
                            </div>
                            
                            {bookingDate ? (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-3">Available Slots</label>
                                    
                                    {selectedDoctor.unavailableDates.includes(bookingDate) ? (
                                        <div className="bg-red-50 text-red-700 p-3 rounded text-sm flex items-center gap-2">
                                            <AlertCircle size={16}/> Doctor is on leave this day.
                                        </div>
                                    ) : daySchedule.length === 0 ? (
                                         <div className="bg-orange-50 text-orange-700 p-3 rounded text-sm flex items-center gap-2">
                                            <Clock size={16}/> No slots configured for this day.
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {daySchedule.map((loc, idx) => (
                                                <div key={idx} className="border border-slate-200 rounded-lg p-3">
                                                    <div className="flex items-center gap-2 mb-3 text-sm font-bold text-slate-700">
                                                        <MapPin size={16} className="text-primary-600"/>
                                                        {loc.clinicName}
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        {loc.slots.length > 0 ? loc.slots.map(time => {
                                                            const isBooked = isSlotBooked(bookingDate, time);
                                                            const isSelected = selectedTimeSlot === time && selectedLocation === loc.clinicName;
                                                            return (
                                                                <button
                                                                    key={time}
                                                                    onClick={() => {
                                                                        setSelectedTimeSlot(time);
                                                                        setSelectedLocation(loc.clinicName);
                                                                    }}
                                                                    disabled={isBooked}
                                                                    className={`px-3 py-1.5 text-sm rounded transition-all ${
                                                                        isSelected 
                                                                        ? 'bg-primary-600 text-white ring-2 ring-primary-200'
                                                                        : isBooked 
                                                                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed decoration-slate-400 line-through'
                                                                            : 'bg-white border border-slate-200 text-slate-700 hover:border-primary-500 hover:bg-primary-50'
                                                                    }`}
                                                                >
                                                                    {time}
                                                                </button>
                                                            )
                                                        }) : (
                                                            <span className="text-xs text-slate-400 italic">No slots</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 italic">Please select a date to see availability.</p>
                            )}
                        </div>
                    ) : (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                        <p className="text-red-800 font-medium">This doctor has temporarily paused bookings.</p>
                        </div>
                    )}
                    
                    <div className="mt-8 flex items-center justify-between bg-slate-50 p-4 rounded-lg">
                        <div>
                        <p className="text-sm text-slate-500">Consultation Fee</p>
                        <p className="text-xl font-bold text-slate-900">${selectedDoctor.fees}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                        <Button 
                            onClick={handleBook} 
                            disabled={!bookingDate || !selectedTimeSlot || !selectedDoctor.isAvailable} 
                            isLoading={isBooking}
                        >
                            Confirm & Pay
                        </Button>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Smartphone size={12} /> WhatsApp reminder enabled
                        </p>
                        </div>
                    </div>
                    </div>
                </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <Card className="h-full">
                    <CardHeader>
                        <CardTitle>Patient Reviews</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-slate-50 p-4 rounded-lg mb-6 border border-slate-100">
                             <h4 className="text-sm font-semibold mb-2">Write a Review</h4>
                             <div className="flex gap-1 mb-3">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button 
                                        key={star} 
                                        type="button"
                                        onClick={() => setReviewRating(star)}
                                        className="focus:outline-none"
                                    >
                                        <Star 
                                            size={20} 
                                            className={`${star <= reviewRating ? 'text-yellow-400 fill-current' : 'text-slate-300'}`} 
                                        />
                                    </button>
                                ))}
                             </div>
                             <textarea 
                                className="w-full text-sm p-2 border border-slate-200 rounded mb-2 h-20 resize-none focus:ring-2 focus:ring-primary-200 outline-none"
                                placeholder="Share your experience..."
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                             />
                             <Button size="sm" onClick={handleSubmitReview} disabled={reviewRating === 0 || isSubmittingReview} isLoading={isSubmittingReview}>Submit Review</Button>
                        </div>

                        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                            {doctorReviews.length > 0 ? doctorReviews.map((review) => (
                                <div key={review.id} className="border-b border-slate-100 pb-4 last:border-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-semibold text-sm text-slate-900">{review.patientName}</span>
                                        <span className="text-xs text-slate-400">{new Date(review.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex text-yellow-400 mb-1">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={12} className={i < review.rating ? 'fill-current' : 'text-slate-200'} />
                                        ))}
                                    </div>
                                    <p className="text-sm text-slate-600 italic">"{review.comment}"</p>
                                </div>
                            )) : (
                                <p className="text-center text-slate-400 text-sm py-4">No reviews yet.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Find your Doctor</h1>
          <p className="text-slate-500">
             Logged in as <span className="font-semibold text-primary-600">{user?.name}</span> <span className="text-xs bg-slate-100 px-1 rounded text-slate-600 ml-1">{user?.username}</span>
          </p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search doctors, specialities..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Upcoming Appointments */}
      {appointments.length > 0 && (
         <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Your Appointments</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {appointments.map(appt => (
                 <Card key={appt.id} className={`border-l-4 ${appt.status === AppointmentStatus.CANCELLED ? 'border-l-red-300 opacity-75' : 'border-l-primary-500'}`}>
                    <CardContent className="p-4">
                       <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-slate-900">{appt.doctorName}</h3>
                            {appt.location && <p className="text-xs text-slate-500 flex items-center gap-1 mt-1"><MapPin size={10}/> {appt.location}</p>}
                          </div>
                          <Badge variant={appt.status === AppointmentStatus.CONFIRMED ? 'success' : appt.status === AppointmentStatus.CANCELLED ? 'danger' : 'default'}>
                            {appt.status}
                          </Badge>
                       </div>
                       <div className="flex items-center gap-4 text-sm text-slate-500 mt-3">
                          <div className="flex items-center gap-1"><Calendar size={14}/> {appt.date}</div>
                          <div className="flex items-center gap-1"><Clock size={14}/> {appt.time}</div>
                       </div>
                       
                       <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-2 text-xs text-emerald-600 font-medium">
                            {appt.status !== AppointmentStatus.CANCELLED && (
                                <>
                                  <Smartphone size={14} />
                                  <span>Reminder On</span>
                                </>
                            )}
                          </div>

                          {(appt.status === AppointmentStatus.PENDING || appt.status === AppointmentStatus.CONFIRMED) && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-red-600 hover:bg-red-50 hover:text-red-700 h-8 px-2"
                              onClick={() => handleCancelAppointment(appt.id)}
                            >
                              Cancel
                            </Button>
                          )}
                       </div>
                    </CardContent>
                 </Card>
               ))}
            </div>
         </div>
      )}

      {/* Doctor Grid */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Top Specialists</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDoctors.map((doc) => (
            <Card key={doc.id} className="hover:shadow-md transition-shadow relative overflow-hidden group">
               {!doc.isAvailable && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-red-500 z-10"></div>
               )}
              <CardContent className="p-0">
                <div className="h-48 overflow-hidden bg-slate-100 rounded-t-xl relative">
                  <img src={doc.avatar} alt={doc.name} className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${!doc.isAvailable ? 'grayscale' : ''}`} />
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-bold flex items-center gap-1">
                    <Star size={12} className="text-yellow-500 fill-current" /> {doc.rating || 'New'}
                  </div>
                  {!doc.isAvailable && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide">Unavailable</span>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-lg text-slate-900">{doc.name}</h3>
                  <div className="flex items-center justify-between mb-2">
                     <p className="text-primary-600 font-medium text-sm">{doc.specialization}</p>
                     <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">{doc.degree}</span>
                  </div>
                  
                  <div className="flex items-center text-xs text-slate-500 mb-4 gap-3">
                     <span className="flex items-center gap-1"><MapPin size={12} /> {doc.location}</span>
                     <span className="flex items-center gap-1"><Award size={12} /> {doc.experience === 0 ? 'Fresher' : `${doc.experience}y`}</span>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <span className="font-bold text-slate-900">${doc.fees} <span className="text-xs font-normal text-slate-500">/visit</span></span>
                    <Button size="sm" onClick={() => setSelectedDoctor(doc)}>
                      {doc.isAvailable ? 'Book Now' : 'View Profile'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};