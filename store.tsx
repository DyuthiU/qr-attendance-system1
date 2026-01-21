
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AttendanceSession, AttendanceRecord, UserRole } from './types';

interface AppContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  sessions: AttendanceSession[];
  setSessions: React.Dispatch<React.SetStateAction<AttendanceSession[]>>;
  records: AttendanceRecord[];
  setRecords: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>;
  createSession: (session: Omit<AttendanceSession, 'id' | 'facultyId' | 'isActive' | 'startTime'>) => AttendanceSession;
  markAttendance: (sessionId: string, student: User, location: { lat: number, lng: number }) => Promise<{ success: boolean; message: string }>;
  currentPath: string;
  navigate: (path: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('qr_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [sessions, setSessions] = useState<AttendanceSession[]>(() => {
    const saved = localStorage.getItem('qr_sessions');
    return saved ? JSON.parse(saved) : [];
  });

  const [records, setRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('qr_records');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentPath, setCurrentPath] = useState(window.location.hash || '#/');

  const navigate = (path: string) => {
    setCurrentPath(path);
    try {
      window.location.hash = path;
    } catch (e) {
      console.warn("Navigation: URL update blocked by environment, using internal state.");
    }
  };

  useEffect(() => {
    const handleHash = () => setCurrentPath(window.location.hash || '#/');
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  useEffect(() => {
    localStorage.setItem('qr_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('qr_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('qr_records', JSON.stringify(records));
  }, [records]);

  const createSession = (data: Omit<AttendanceSession, 'id' | 'facultyId' | 'isActive' | 'startTime'>) => {
    if (!currentUser) throw new Error("Auth required");
    const newSession: AttendanceSession = {
      ...data,
      id: crypto.randomUUID(),
      facultyId: currentUser.id,
      isActive: true,
      startTime: Date.now(),
    };
    setSessions(prev => [newSession, ...prev]);
    return newSession;
  };

  const markAttendance = async (sessionId: string, student: User, location: { lat: number, lng: number }) => {
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return { success: false, message: "Session not found" };
    
    if (Date.now() > session.endTime) {
      return { success: false, message: "Attendance session has expired" };
    }

    const existing = records.find(r => r.sessionId === sessionId && r.studentId === student.id);
    if (existing) return { success: false, message: "You have already marked attendance for this session" };

    const newRecord: AttendanceRecord = {
      id: crypto.randomUUID(),
      sessionId,
      studentId: student.id,
      studentUsn: student.usn,
      timestamp: Date.now(),
      location,
      isVerified: true,
    };

    setRecords(prev => [...prev, newRecord]);
    return { success: true, message: "Attendance marked successfully!" };
  };

  return (
    <AppContext.Provider value={{ 
      currentUser, setCurrentUser, 
      sessions, setSessions, 
      records, setRecords,
      createSession, markAttendance,
      currentPath, navigate
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useStore must be used within AppProvider");
  return context;
};
