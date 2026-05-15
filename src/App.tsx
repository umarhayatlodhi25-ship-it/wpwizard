/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { SuperAdminDashboard } from './pages/SuperAdminDashboard';
import { SchoolAdminDashboard } from './pages/SchoolAdminDashboard';
import { StudentManager } from './pages/StudentManager';
import { StaffManager } from './pages/StaffManager';
import { AttendanceManager } from './pages/AttendanceManager';
import { FeeManager } from './pages/FeeManager';
import { InquiryManager } from './pages/InquiryManager';
import { AcademicManager } from './pages/AcademicManager';
import { Settings } from './pages/Settings';
import { SchoolDetails } from './pages/SchoolDetails';
import { DashboardRedirect } from './components/DashboardRedirect';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<SchoolAdminDashboard />} />
              <Route path="/students" element={<StudentManager />} />
              <Route path="/staff" element={<StaffManager />} />
              <Route path="/attendance" element={<AttendanceManager />} />
              <Route path="/fees" element={<FeeManager />} />
              <Route path="/inquiries" element={<InquiryManager />} />
              <Route path="/academics" element={<AcademicManager />} />
              <Route path="/settings" element={<Settings />} />
              
              <Route path="/super-admin" element={<ProtectedRoute allowedRoles={['super-admin']} />}>
                <Route index element={<SuperAdminDashboard />} />
                <Route path="schools" element={<SuperAdminDashboard />} />
                <Route path="schools/:schoolId" element={<SchoolDetails />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<DashboardRedirect />} />
          <Route path="*" element={<DashboardRedirect />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
