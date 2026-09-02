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
import CustomerOrderPage from './features/orders/CustomerOrderPage'
import CashierOrdersPage from './features/orders/CashierOrdersPage'
import { useAuth } from './context/AuthContext'

function App() {
  const { user } = useAuth();
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Protected Routes Wrapper */}
      <Route element={<ProtectedRoute allowedRoles={['admin', 'user', 'customer']} />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Dashboard available to all authenticated users */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Customer Routes */}
          <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
            <Route path="/place-order" element={<CustomerOrderPage />} />
          </Route>

          {/* Cashier and Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin', 'user']} />}>
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/sales" element={<SalesPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/orders" element={<CashierOrdersPage />} />
            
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
      </Route>
      
      {/* Catch all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
