
export enum UserRole {
  FACULTY = 'FACULTY',
  STUDENT = 'STUDENT'
}

export interface User {
  id: string;
  usn: string;
  role: UserRole;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface AttendanceSession {
  id: string;
  facultyId: string;
  subject: string;
  startTime: number;
  endTime: number;
  location: Location;
  radius: number; // in meters
  isActive: boolean;
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  studentUsn: string;
  timestamp: number;
  location: Location;
  isVerified: boolean;
}
