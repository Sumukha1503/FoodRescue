import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/components/Layout";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { DonorDashboard } from "./pages/DonorDashboard";
import { NGODashboard } from "./pages/NGODashboard";
import { VolunteerDashboard } from "./pages/VolunteerDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminPriorityDashboard } from "./pages/AdminPriorityDashboard";
import { getCurrentUser } from "./services/api";

// Private Route wrapper with role-based access control
function PrivateRoute({ children, allowedRoles }) {
  const user = getCurrentUser();
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to appropriate dashboard if user tries to access wrong role
    return <Navigate to="/dashboard" />;
  }
  
  return children;
}

// Dashboard router - redirects to role-specific dashboard
function DashboardRouter() {
  const user = getCurrentUser();
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  switch (user.role) {
    case 'admin':
      return <Navigate to="/dashboard/admin" replace />;
    case 'donor':
      return <Navigate to="/dashboard/donor" replace />;
    case 'ngo':
      return <Navigate to="/dashboard/ngo" replace />;
    case 'volunteer':
      return <Navigate to="/dashboard/volunteer" replace />;
    default:
      return <Navigate to="/" />;
  }
}

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Dashboard Router - redirects to role-specific dashboard */}
          <Route path="/dashboard" element={<DashboardRouter />} />
          
          {/* Role-specific dashboards with access control */}
          <Route
            path="/dashboard/admin"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/priority"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminPriorityDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/donor"
            element={
              <PrivateRoute allowedRoles={['donor']}>
                <DonorDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/ngo"
            element={
              <PrivateRoute allowedRoles={['ngo']}>
                <NGODashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/volunteer"
            element={
              <PrivateRoute allowedRoles={['volunteer']}>
                <VolunteerDashboard />
              </PrivateRoute>
            }
          />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;