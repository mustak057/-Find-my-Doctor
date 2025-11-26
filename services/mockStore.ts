import { User, UserRole, DoctorProfile, PatientProfile, Appointment, AppointmentStatus, Review, WeeklySchedule } from '../types';

// Configuration: Set this to true (or use ENV variable) to use real backend for OTP
const USE_REAL_BACKEND = false; // Change to true when connecting to server.js
const API_URL = 'http://localhost:5000/api';

// Helper to generate default schedule
const generateDefaultSchedule = (): WeeklySchedule => {
  const schedule: WeeklySchedule = {};
  // Mon-Fri
  for (let i = 1; i <= 5; i++) {
    schedule[i] = [
      {
        clinicName: 'Main Clinic',
        slots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']
      }
    ];
  }
  return schedule;
};

// Initial Seed Data
const MOCK_DOCTORS: DoctorProfile[] = [
  {
    id: 'd1',
    name: 'Dr. Sarah Wilson',
    username: '@sarah_md',
    email: 'sarah@findmydoctor.com',
    role: UserRole.DOCTOR,
    phone: '1234567890',
    specialization: 'Cardiologist',
    degree: 'MD',
    experience: 12,
    fees: 150,
    bio: 'Expert in cardiovascular health with over a decade of experience in top hospitals.',
    location: 'New York, NY',
    rating: 4.9,
    patientsCount: 1200,
    weeklySchedule: {
      1: [{ clinicName: 'Heart Center NY', slots: ['09:00', '10:00', '11:00'] }, { clinicName: 'Private Clinic', slots: ['15:00', '16:00', '17:00'] }], // Mon: Two locations
      2: [{ clinicName: 'Heart Center NY', slots: ['09:00', '10:00', '11:00'] }],
      3: [{ clinicName: 'Heart Center NY', slots: ['09:00', '10:00', '11:00'] }],
      4: [{ clinicName: 'Heart Center NY', slots: ['09:00', '10:00', '11:00'] }],
      5: [{ clinicName: 'Heart Center NY', slots: ['09:00', '10:00', '11:00'] }]
    },
    activeDays: [1, 2, 3, 4, 5],
    isAvailable: true,
    unavailableDates: [],
    avatar: 'https://picsum.photos/200/200?random=1'
  },
  {
    id: 'd2',
    name: 'Dr. James Chen',
    username: '@james_skin',
    role: UserRole.DOCTOR,
    phone: '9876543210',
    specialization: 'Dermatologist',
    degree: 'MBBS',
    experience: 8,
    fees: 100,
    bio: 'Specializing in skin care, acne treatment, and cosmetic procedures.',
    location: 'San Francisco, CA',
    rating: 4.7,
    patientsCount: 850,
    weeklySchedule: generateDefaultSchedule(),
    activeDays: [1, 2, 3, 4, 5],
    isAvailable: true,
    unavailableDates: ['2024-12-25'],
    avatar: 'https://picsum.photos/200/200?random=2'
  },
  {
    id: 'd3',
    name: 'Dr. Emily Carter',
    username: '@emily_kids',
    role: UserRole.DOCTOR,
    phone: '5555555555',
    specialization: 'Pediatrician',
    degree: 'MD',
    experience: 15,
    fees: 120,
    bio: 'Compassionate care for children from infancy through adolescence.',
    location: 'Chicago, IL',
    rating: 4.9,
    patientsCount: 2100,
    weeklySchedule: {
       1: [{ clinicName: 'Kids Care', slots: ['08:00', '09:00']}],
       2: [{ clinicName: 'Kids Care', slots: ['08:00', '09:00']}],
       3: [{ clinicName: 'Kids Care', slots: ['08:00', '09:00']}],
       4: [{ clinicName: 'Kids Care', slots: ['08:00', '09:00']}],
       5: [{ clinicName: 'Kids Care', slots: ['08:00', '09:00']}],
       6: [{ clinicName: 'Kids Care', slots: ['10:00', '11:00']}] // Sat
    },
    activeDays: [1, 2, 3, 4, 5, 6],
    isAvailable: false, // Currently offline
    unavailableDates: [],
    avatar: 'https://picsum.photos/200/200?random=3'
  }
];

const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'a1',
    doctorId: 'd1',
    patientId: 'p1',
    patientName: 'John Doe',
    patientUsername: '@john_doe',
    patientPhone: '1112223333',
    doctorName: 'Dr. Sarah Wilson',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    location: 'Heart Center NY',
    status: AppointmentStatus.CONFIRMED,
    createdAt: new Date().toISOString()
  },
  {
    id: 'a2',
    doctorId: 'd1',
    patientId: 'p2',
    patientName: 'Jane Smith',
    patientUsername: '@jane_smith',
    patientPhone: '4445556666',
    doctorName: 'Dr. Sarah Wilson',
    date: new Date().toISOString().split('T')[0],
    time: '14:00',
    location: 'Heart Center NY',
    status: AppointmentStatus.PENDING,
    createdAt: new Date().toISOString()
  }
];

const MOCK_REVIEWS: Review[] = [
  {
    id: 'r1',
    doctorId: 'd1',
    patientId: 'p1',
    patientName: 'John Doe',
    rating: 5,
    comment: 'Dr. Wilson is amazing! Very thorough and kind.',
    date: new Date().toISOString()
  },
  {
    id: 'r2',
    doctorId: 'd1',
    patientId: 'p2',
    patientName: 'Jane Smith',
    rating: 4,
    comment: 'Great doctor, but wait time was a bit long.',
    date: new Date().toISOString()
  }
];

// LocalStorage Helper
const STORAGE_KEYS = {
  USERS: 'findmydoctor_users',
  APPOINTMENTS: 'findmydoctor_appointments',
  REVIEWS: 'findmydoctor_reviews',
  CURRENT_USER: 'findmydoctor_current_user'
};

class MockService {
  constructor() {
    this.init();
  }

  private init() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(MOCK_DOCTORS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.APPOINTMENTS)) {
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(MOCK_APPOINTMENTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.REVIEWS)) {
        localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(MOCK_REVIEWS));
    }
  }

  // --- Auth (Phone + OTP) ---

  async sendOTP(phone: string): Promise<boolean> {
    if (USE_REAL_BACKEND) {
        try {
            const res = await fetch(`${API_URL}/send-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone })
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message);
            return true;
        } catch (error: any) {
            console.error('API Error:', error);
            throw new Error(error.message || 'Failed to send OTP');
        }
    } else {
        // Mock Implementation
        await new Promise(r => setTimeout(r, 800));
        console.log(`[WhatsApp Mock] Message sent to ${phone}: Your verification code is 1234.`);
        alert(`[Demo Mode] WhatsApp message sent to ${phone}.\n\nOTP: 1234`);
        return true;
    }
  }

  async verifyOTP(phone: string, code: string): Promise<boolean> {
    if (USE_REAL_BACKEND) {
        try {
            const res = await fetch(`${API_URL}/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, code })
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message);
            return true;
        } catch (error: any) {
             console.error('API Error:', error);
             throw new Error(error.message || 'Invalid OTP');
        }
    } else {
        // Mock Implementation
        await new Promise(r => setTimeout(r, 500));
        return code === '1234';
    }
  }

  async loginWithPhone(phone: string, role: UserRole): Promise<User | null> {
    await new Promise(r => setTimeout(r, 600));
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const user = users.find((u: User) => u.phone === phone && u.role === role);
    
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      // Simulate sending a "Magic Link" for future access
      console.log(`[WhatsApp Mock] Magic Link sent to ${phone}: https://findmydoctor.com/?token=${btoa(user.id)}`);
      if (!USE_REAL_BACKEND) {
         alert(`Welcome back! We've sent a magic link to your WhatsApp (${phone}) for easier login next time.`);
      }
      return user;
    }
    return null;
  }

  private generateUsername(name: string): string {
    const cleanName = name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    const randomSuffix = Math.floor(Math.random() * 900) + 100;
    return `@${cleanName}_${randomSuffix}`;
  }

  async register(user: Partial<User>): Promise<User> {
    await new Promise(r => setTimeout(r, 800));
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    
    // Check if phone already exists
    const exists = users.find((u: User) => u.phone === user.phone && u.role === user.role);
    if (exists) throw new Error('Phone number already registered for this role.');

    const username = this.generateUsername(user.name || 'user');

    const baseUser = {
      ...user,
      id: Math.random().toString(36).substr(2, 9),
      username: username,
      avatar: `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 100)}`
    };

    let newUser: User;
    
    if (user.role === UserRole.DOCTOR) {
       // Set default values for new doctors
       newUser = {
         ...baseUser,
         isAvailable: true,
         unavailableDates: [],
         activeDays: [1, 2, 3, 4, 5], 
         weeklySchedule: generateDefaultSchedule(),
         rating: 0,
         patientsCount: 0,
         fees: 50,
         degree: 'MBBS',
         specialization: 'General Physician',
         experience: 0,
         bio: 'Please update your bio in settings.',
         location: 'Not Specified'
       } as DoctorProfile;
    } else {
       // Initialize as PatientProfile
       newUser = {
          ...baseUser,
          age: 0,
          bloodGroup: 'Not Specified'
       } as PatientProfile;
    }
    
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));
    
    if (!USE_REAL_BACKEND) {
        alert(`Registration Successful! Your unique ID is ${username}. We sent a Magic Link to ${user.phone} on WhatsApp.`);
    }
    return newUser;
  }

  logout() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }

  getCurrentUser(): User | null {
    const u = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return u ? JSON.parse(u) : null;
  }

  // --- Doctors ---
  async getDoctors(): Promise<DoctorProfile[]> {
    await new Promise(r => setTimeout(r, 500));
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    return users.filter((u: User) => u.role === UserRole.DOCTOR);
  }

  async getDoctorById(id: string): Promise<DoctorProfile | undefined> {
    const doctors = await this.getDoctors();
    return doctors.find(d => d.id === id);
  }

  // --- Patients ---
  async getPatientById(id: string): Promise<PatientProfile | undefined> {
      await new Promise(r => setTimeout(r, 400));
      const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
      return users.find((u: User) => u.id === id && u.role === UserRole.PATIENT);
  }

  async updatePatientProfile(patientId: string, updates: Partial<PatientProfile>): Promise<PatientProfile> {
      await new Promise(r => setTimeout(r, 600));
      const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
      const index = users.findIndex((u: User) => u.id === patientId);

      if (index === -1) throw new Error("Patient not found");

      const updatedUser = { ...users[index], ...updates };
      users[index] = updatedUser;

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.id === patientId) {
          localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
      }
      return updatedUser;
  }

  async updateDoctorSchedule(doctorId: string, schedule: WeeklySchedule, unavailableDates: string[]): Promise<void> {
    await new Promise(r => setTimeout(r, 500));
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const index = users.findIndex((u: User) => u.id === doctorId);
    
    if (index !== -1) {
      users[index].weeklySchedule = schedule;
      // Derive activeDays
      const activeDays = Object.keys(schedule).map(Number).filter(day => schedule[day] && schedule[day].length > 0);
      users[index].activeDays = activeDays;
      users[index].unavailableDates = unavailableDates;

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      
      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.id === doctorId) {
        const updatedUser = users[index];
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
      }
    }
  }
  
  async updateDoctorAvailability(doctorId: string, isAvailable: boolean, unavailableDates: string[], activeDays: number[]): Promise<void> {
      await new Promise(r => setTimeout(r, 500));
      const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
      const index = users.findIndex((u: User) => u.id === doctorId);
      if (index !== -1) {
        users[index].isAvailable = isAvailable;
        users[index].unavailableDates = unavailableDates;
        
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        
        const currentUser = this.getCurrentUser();
        if (currentUser && currentUser.id === doctorId) {
            const updatedUser = users[index];
            localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
        }
      }
  }

  async updateDoctorProfile(doctorId: string, updates: Partial<DoctorProfile>): Promise<DoctorProfile> {
    await new Promise(r => setTimeout(r, 800));
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const index = users.findIndex((u: User) => u.id === doctorId);
    
    if (index === -1) throw new Error("Doctor not found");

    const updatedUser = { ...users[index], ...updates };
    users[index] = updatedUser;
    
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    
    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === doctorId) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
    }

    return updatedUser;
  }

  // --- Reviews ---
  async getReviews(doctorId: string): Promise<Review[]> {
    await new Promise(r => setTimeout(r, 400));
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS) || '[]');
    return all.filter((r: Review) => r.doctorId === doctorId).sort((a: Review, b: Review) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async addReview(review: Omit<Review, 'id' | 'date'>): Promise<Review> {
    await new Promise(r => setTimeout(r, 600));
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.REVIEWS) || '[]');
    const newReview: Review = {
        ...review,
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString()
    };
    all.push(newReview);
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(all));

    // Update Doctor Average Rating
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const docIndex = users.findIndex((u: User) => u.id === review.doctorId);
    if (docIndex !== -1) {
        const docReviews = all.filter((r: Review) => r.doctorId === review.doctorId);
        const totalRating = docReviews.reduce((sum: number, r: Review) => sum + r.rating, 0);
        const avgRating = Number((totalRating / docReviews.length).toFixed(1));
        
        users[docIndex].rating = avgRating;
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }

    return newReview;
  }

  // --- Appointments ---
  async getAppointments(userId: string, role: UserRole): Promise<Appointment[]> {
    await new Promise(r => setTimeout(r, 600));
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    if (role === UserRole.DOCTOR) {
      return all.filter((a: Appointment) => a.doctorId === userId);
    } else {
      return all.filter((a: Appointment) => a.patientId === userId);
    }
  }

  async createAppointment(appt: Partial<Appointment>): Promise<Appointment> {
    await new Promise(r => setTimeout(r, 800));
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    
    // Look up patient username if not provided
    let username = appt.patientUsername;
    if (!username) {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        const patient = users.find((u: User) => u.id === appt.patientId);
        username = patient ? patient.username : 'Guest';
    }

    const newAppt: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      status: AppointmentStatus.PENDING,
      createdAt: new Date().toISOString(),
      patientUsername: username,
      ...appt
    } as Appointment;
    
    all.push(newAppt);
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(all));
    return newAppt;
  }

  async updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<void> {
    await new Promise(r => setTimeout(r, 500));
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    const idx = all.findIndex((a: Appointment) => a.id === id);
    if (idx !== -1) {
      all[idx].status = status;
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(all));
    }
  }

  async updateAppointmentPrescription(id: string, prescription: string): Promise<void> {
    await new Promise(r => setTimeout(r, 600));
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]');
    const idx = all.findIndex((a: Appointment) => a.id === id);
    if (idx !== -1) {
      all[idx].prescription = prescription;
      localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(all));
    }
  }
}

export const api = new MockService();