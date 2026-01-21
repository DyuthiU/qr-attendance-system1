
import React from 'react';
import { AppProvider, useStore } from './store';
import { Layout } from './components/Layout';
import { Landing } from './views/Landing';
import { Auth } from './views/Auth';
import { FacultyDashboard } from './views/FacultyDashboard';
import { QRSessionView } from './views/QRSessionView';
import { StudentDashboard } from './views/StudentDashboard';
import { Scanner } from './views/Scanner';
import { UserRole } from './types';

const AppContent: React.FC = () => {
  const { currentUser, currentPath, navigate } = useStore();

  const renderRoute = () => {
    // Auth Guard
    if (!currentUser && currentPath.startsWith('#/faculty')) {
      navigate('#/login/faculty');
      return <Auth role={UserRole.FACULTY} />;
    }
    if (!currentUser && currentPath.startsWith('#/student')) {
      navigate('#/login/student');
      return <Auth role={UserRole.STUDENT} />;
    }

    // Routing Logic
    if (!currentPath || currentPath === '#/') return <Landing />;
    if (currentPath === '#/login/faculty') return <Auth role={UserRole.FACULTY} isSignupMode={false} />;
    if (currentPath === '#/signup/faculty') return <Auth role={UserRole.FACULTY} isSignupMode={true} />;
    if (currentPath === '#/login/student') return <Auth role={UserRole.STUDENT} isSignupMode={false} />;
    if (currentPath === '#/signup/student') return <Auth role={UserRole.STUDENT} isSignupMode={true} />;
    
    // Faculty Routes
    if (currentPath === '#/faculty') return <FacultyDashboard />;
    if (currentPath.startsWith('#/faculty/session/')) return <QRSessionView />;
    
    // Student Routes
    if (currentPath === '#/student') return <StudentDashboard />;
    if (currentPath === '#/student/scan') return <Scanner />;

    return <Landing />;
  };

  return (
    <Layout>
      {renderRoute()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
