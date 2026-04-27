import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Auth pages
import Login    from './pages/Login';
import Register from './pages/Register';

// Shared
import Profile from './pages/Profile';

// HR pages
import HRDashboard    from './pages/hr/Dashboard';
import JobEditor      from './pages/hr/JobEditor';
import Applicants     from './pages/hr/Applicants';
import ApplicantReview from './pages/hr/ApplicantReview';

// Applicant pages
import JobBoard        from './pages/applicant/JobBoard';
import JobDetail       from './pages/applicant/JobDetail';
import MyApplications  from './pages/applicant/MyApplications';

const Layout = ({ children }) => (
  <>
    <Navbar />
    <main>{children}</main>
  </>
);

const App = () => (
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Shared protected */}
        <Route path="/profile/:id" element={
          <ProtectedRoute>
            <Layout><Profile /></Layout>
          </ProtectedRoute>
        } />

        {/* HR routes */}
        <Route path="/hr/dashboard" element={
          <ProtectedRoute role="hr">
            <Layout><HRDashboard /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/hr/jobs/new" element={
          <ProtectedRoute role="hr">
            <Layout><JobEditor /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/hr/jobs/:id/edit" element={
          <ProtectedRoute role="hr">
            <Layout><JobEditor /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/hr/jobs/:jobId/applicants" element={
          <ProtectedRoute role="hr">
            <Layout><Applicants /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/hr/applicant/:id" element={
          <ProtectedRoute role="hr">
            <Layout><ApplicantReview /></Layout>
          </ProtectedRoute>
        } />

        {/* Applicant routes */}
        <Route path="/jobs" element={
          <ProtectedRoute role="applicant">
            <Layout><JobBoard /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/jobs/:id" element={
          <ProtectedRoute role="applicant">
            <Layout><JobDetail /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/my-applications" element={
          <ProtectedRoute role="applicant">
            <Layout><MyApplications /></Layout>
          </ProtectedRoute>
        } />

        {/* Fallbacks */}
        <Route path="/unauthorized" element={
          <div className="min-h-screen flex items-center justify-center text-center px-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-2">Access denied</h1>
              <p className="text-gray-500 mb-6">You don't have permission to view this page.</p>
              <a href="/login" className="btn-primary">Back to login</a>
            </div>
          </div>
        } />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

export default App;
