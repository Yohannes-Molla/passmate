import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { dataService } from './services/dataService';
import Layout from './components/layout/Layout';
import Dashboard from './views/Dashboard';
import PracticeSetup from './views/PracticeSetup';
import PracticeSession from './views/PracticeSession';
import ExamSetup from './views/ExamSetup';
import ExamSession from './views/ExamSession';
import Results from './views/Results';
import Progress from './views/Progress';
import Onboarding from './views/Onboarding';

import Profile from './views/Profile';
import Settings from './views/Settings';

import Login from './views/Login';
import ResetPassword from './views/ResetPassword';

function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initData = async () => {
      await dataService.initialize();
      setLoading(false);
    };
    initData();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-cream-50 dark:bg-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/practice-setup" element={<PracticeSetup />} />
          <Route path="/practice" element={<PracticeSession />} />
          <Route path="/exam-setup" element={<ExamSetup />} />
          <Route path="/exam" element={<ExamSession />} />
          <Route path="/results" element={<Results />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
