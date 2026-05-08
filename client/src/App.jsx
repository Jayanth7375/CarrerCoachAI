import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Chatbot from './pages/Chatbot';
import Jobs from './pages/Jobs';
import Analytics from './pages/Analytics';
import Interview from './pages/Interview';
import GithubAnalyzer from './pages/GithubAnalyzer';
import Gamification from './pages/Gamification';

import ResumeBuilder from './pages/ResumeBuilder';
import Courses from './pages/Courses';
import Planner from './pages/Planner';
import Calendar from './pages/Calendar';
import Community from './pages/Community';
import Friends from './pages/Friends';
import Contest from './pages/Contest';
import Leaderboard from './pages/Leaderboard';
import Navbar from './components/Navbar';
import { BackgroundPaths } from './components/ui/background-paths';

// Enterprise Expansion Pages
import CompanyLogin from './pages/CompanyLogin';
import CompanyDashboard from './pages/CompanyDashboard';
import JobPost from './pages/JobPost';
import CandidateMatches from './pages/CandidateMatches';
import LearningInsights from './pages/LearningInsights';
import PredictionDashboard from './pages/PredictionDashboard';
import CertificateUpload from './pages/CertificateUpload';

// Futuristic Advanced Pages
import CareerPredictor from './pages/CareerPredictor';
import ProjectGenerator from './pages/ProjectGenerator';
import CareerTwin from './pages/CareerTwin';
import BurnoutTracker from './pages/BurnoutTracker';
import VideoInterview from './pages/VideoInterview';

// Auth validation check
const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

const ProtectedRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function AppContent() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';
  const paddingTop = isLandingPage ? '100px' : '170px';

  return (
    <BackgroundPaths hidePaths={isLandingPage}>
      <Navbar />
      <main className="flex-grow container mx-auto px-4 pb-8 relative z-10 animate-fade-in" style={{ paddingTop }}>
          <Routes>
            {/* Authentications */}
            <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/company/login" element={<CompanyLogin />} />

              {/* Student Channels */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/chat" element={
                <ProtectedRoute>
                  <Chatbot />
                </ProtectedRoute>
              } />
              <Route path="/jobs" element={
                <ProtectedRoute>
                  <Jobs />
                </ProtectedRoute>
              } />
              <Route path="/analytics" element={
                <ProtectedRoute>
                  <Analytics />
                </ProtectedRoute>
              } />
              <Route path="/interview" element={
                <ProtectedRoute>
                  <Interview />
                </ProtectedRoute>
              } />
              <Route path="/github" element={
                <ProtectedRoute>
                  <GithubAnalyzer />
                </ProtectedRoute>
              } />
              <Route path="/rewards" element={
                <ProtectedRoute>
                  <Gamification />
                </ProtectedRoute>
              } />

              <Route path="/resume-builder" element={
                <ProtectedRoute>
                  <ResumeBuilder />
                </ProtectedRoute>
              } />
              <Route path="/courses" element={
                <ProtectedRoute>
                  <Courses />
                </ProtectedRoute>
              } />
              <Route path="/planner" element={
                <ProtectedRoute>
                  <Planner />
                </ProtectedRoute>
              } />
              <Route path="/calendar" element={
                <ProtectedRoute>
                  <Calendar />
                </ProtectedRoute>
              } />
              <Route path="/community" element={
                <ProtectedRoute>
                  <Community />
                </ProtectedRoute>
              } />
              <Route path="/friends" element={
                <ProtectedRoute>
                  <Friends />
                </ProtectedRoute>
              } />
              <Route path="/contest" element={
                <ProtectedRoute>
                  <Contest />
                </ProtectedRoute>
              } />
              <Route path="/leaderboard" element={
                <ProtectedRoute>
                  <Leaderboard />
                </ProtectedRoute>
              } />

              {/* Enterprise Expansion Routes */}
              <Route path="/company/dashboard" element={
                <ProtectedRoute>
                  <CompanyDashboard />
                </ProtectedRoute>
              } />
              <Route path="/company/job-post" element={
                <ProtectedRoute>
                  <JobPost />
                </ProtectedRoute>
              } />
              <Route path="/company/matches/:jobId" element={
                <ProtectedRoute>
                  <CandidateMatches />
                </ProtectedRoute>
              } />
              <Route path="/insights" element={
                <ProtectedRoute>
                  <LearningInsights />
                </ProtectedRoute>
              } />
              <Route path="/predictions" element={
                <ProtectedRoute>
                  <PredictionDashboard />
                </ProtectedRoute>
              } />
              <Route path="/certificates" element={
                <ProtectedRoute>
                  <CertificateUpload />
                </ProtectedRoute>
              } />

              {/* Futuristic Advanced Routes */}
              <Route path="/career-predictor" element={
                <ProtectedRoute>
                  <CareerPredictor />
                </ProtectedRoute>
              } />
              <Route path="/project-generator" element={
                <ProtectedRoute>
                  <ProjectGenerator />
                </ProtectedRoute>
              } />
              <Route path="/career-twin" element={
                <ProtectedRoute>
                  <CareerTwin />
                </ProtectedRoute>
              } />
              <Route path="/burnout-tracker" element={
                <ProtectedRoute>
                  <BurnoutTracker />
                </ProtectedRoute>
              } />
              <Route path="/video-interview" element={
                <ProtectedRoute>
                  <VideoInterview />
                </ProtectedRoute>
              } />

            {/* Defaults */}
            <Route path="/" element={<Landing />} />
          </Routes>
      </main>
    </BackgroundPaths>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
