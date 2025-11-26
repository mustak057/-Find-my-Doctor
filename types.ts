import React from 'react';

export enum UserRole {
  PATIENT = 'PATIENT',
  DOCTOR = 'DOCTOR',
  ADMIN = 'ADMIN'
}

export enum AppointmentStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface User {
  id: string;
  name: string;
  username: string; // Unique ID generated from name (e.g. @john_123)
  email?: string; // Optional now
  role: UserRole;
  avatar?: string;
  phone: string; // Mandatory, acts as primary ID for auth
}

export interface ScheduleLocation {
  clinicName: string; // e.g., "City Hospital" or "Home Clinic"
  slots: string[]; // ["09:00", "09:30"]
}

// Key is 0 (Sunday) to 6 (Saturday)
export type WeeklySchedule = Record<number, ScheduleLocation[]>;

export interface DoctorProfile extends User {
  specialization: string;
  degree: string;
  experience: number; // years
  fees: number;
  bio: string;
  location: string; // Primary location string (display only)
  rating: number;
  patientsCount: number;
  // availability: string[]; // DEPRECATED: Use weeklySchedule instead
  weeklySchedule: WeeklySchedule; 
  activeDays: number[]; // Derived from weeklySchedule keys
  isAvailable: boolean; // Global toggle for "Accepting Appointments"
  unavailableDates: string[]; // ISO Date strings ['2023-10-25'] for specific time off
}

export interface PatientProfile extends User {
  age: number;
  bloodGroup?: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  patientUsername?: string;
  patientPhone: string;
  doctorName: string;
  date: string; // ISO Date string
  time: string;
  location?: string; // Which clinic this appointment is at
  status: AppointmentStatus;
  notes?: string;
  prescription?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  doctorId: string;
  patientId: string;
  patientName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}