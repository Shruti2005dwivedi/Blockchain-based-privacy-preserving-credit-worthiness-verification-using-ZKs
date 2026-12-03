import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import BorrowerDashboard from './pages/BorrowerDashboard'
import BankDashboard from './pages/BankDashboard'
import LenderDashboard from './pages/LenderDashboard'
import AdminDashboard from './pages/AdminDashboard'

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: string[] }) => {
  const { user, isAuthenticated } = useAuth()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  if (user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }
  
  return <>{children}</>
}

function AppRoutes() {
  const { user, isAuthenticated } = useAuth()
  
  // Redirect authenticated users to their dashboard
  if (isAuthenticated && user) {
    const dashboardMap: Record<string, string> = {
      BORROWER: '/borrower',
      BANK: '/bank',
      LENDER: '/lender',
      ADMIN: '/admin'
    }
    
    return (
      <Routes>
        <Route path="/" element={<Navigate to={dashboardMap[user.role] || '/login'} replace />} />
        <Route path="/login" element={<Navigate to={dashboardMap[user.role] || '/'} replace />} />
        <Route path="/register" element={<Navigate to={dashboardMap[user.role] || '/'} replace />} />
        
        <Route path="/borrower" element={
          <ProtectedRoute allowedRoles={['BORROWER']}>
            <BorrowerDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/bank" element={
          <ProtectedRoute allowedRoles={['BANK']}>
            <BankDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/lender" element={
          <ProtectedRoute allowedRoles={['LENDER']}>
            <LenderDashboard />
          </ProtectedRoute>
        } />
        
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    )
  }
  
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
