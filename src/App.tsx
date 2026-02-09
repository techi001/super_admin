import type { ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import DashboardLayout from './layouts/DashboardLayout';
import ManageSchools from './pages/ManageSchools';

import MySchool from './pages/MySchool';
import Login from './pages/Login';
import ManageServices from './pages/ManageServices';
import ManageSchedule from './pages/ManageSchedule';
import Revenue from './pages/Revenue';
import SchoolAdminHome from './pages/SchoolAdminHome';
import SuperAdminHome from '../src/pages/SuperAdminHome';
import ParentStats from '../src/pages/ParentStats';
import SchoolStats from '../src/pages/SchoolStats';
import BookingList from '../src/pages/BookingList';
import ManageUsers from './pages/ManageUsers';
import CreateUser from './pages/CreateUser';
import Account from './pages/Account';
import ResetPassword from './pages/ResetPassword';

// Page Component Imports

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/admin" element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }>
        {/* Conditional Home based on Role */}
        <Route index element={user?.role === 'school_admin' ? <SchoolAdminHome /> : <SuperAdminHome />} />

        {/* School Admin Routes */}
        <Route path="my-school" element={<MySchool />} />
        <Route path="services" element={<ManageServices />} />
        <Route path="schedule" element={<ManageSchedule />} />
        <Route path="revenue" element={<Revenue />} />

        {/* Super Admin Routes */}
        <Route path="schools" element={<ManageSchools />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="create-user" element={<CreateUser />} />
        <Route path="parents-stats" element={<ParentStats />} />
        <Route path="schools-analytics" element={<SchoolStats />} />
        <Route path="bookings-master" element={<BookingList />} />
        <Route path="analytics" element={<SuperAdminHome />} />

        {/* Shared Routes */}
        <Route path="account" element={<Account />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;
