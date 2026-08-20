import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './features/auth/Login'
import Dashboard from './features/dashboard/Dashboard'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/auth/ProtectedRoute'
import AuditLogsPage from './features/audit-logs/AuditLogsPage'
import InventoryPage from './features/inventory/InventoryPage'
import SalesPage from './features/sales/SalesPage'
import CustomersPage from './features/customers/CustomersPage'
import SuppliersPage from './features/suppliers/SuppliersPage'
import ReportsPage from './features/reports/ReportsPage'
import DeliveryHistoryPage from './features/suppliers/DeliveryHistoryPage'
import StaffPage from './features/staff/StaffPage'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Protected Routes Wrapper */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'user']} />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/sales" element={<SalesPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          
          {/* Admin Only Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/delivery-history" element={<DeliveryHistoryPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/staff" element={<StaffPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
          </Route>
        </Route>
      </Route>
      
      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
