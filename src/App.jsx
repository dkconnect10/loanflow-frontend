import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Pages 
import Login from './pages/Login'
import Register from './pages/Register'
import CustomerDashboard from './pages/customer/Dashboard'
import OfficerDashboard from './pages/officer/Dashboard'
import AdminDashboard from './pages/admin/Dashboard'
import ApplyLoan from './pages/customer/ApplyLoan'
import LoanDetail from './pages/customer/LoanDetail'
import PayEMI from './pages/customer/PayEMI'

// Protected Route
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user } = useAuth()
    if (!user) return <Navigate to="/login" />
    if (!allowedRoles.includes(user.role)) return <Navigate to="/login" />
    return children
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Customer */}
                <Route path="/dashboard" element={
                    <ProtectedRoute allowedRoles={['CUSTOMER']}>
                        <CustomerDashboard />
                    </ProtectedRoute>
                } />

                <Route path="/apply-loan" element={        
                    <ProtectedRoute allowedRoles={['CUSTOMER']}>
                        <ApplyLoan />
                    </ProtectedRoute>
                } />

                <Route path="/loan/:id" element={
                    <ProtectedRoute allowedRoles={['CUSTOMER']}>
                        <LoanDetail />
                    </ProtectedRoute>
                } />

                <Route path="/pay-emi/:loanId/:emiNumber" element={
                    <ProtectedRoute allowedRoles={['CUSTOMER']}>
                        <PayEMI />
                    </ProtectedRoute>
                } />
                
                {/* Officer */}
                <Route path="/officer" element={
                    <ProtectedRoute allowedRoles={['LOAN_OFFICER']}>
                        <OfficerDashboard />
                    </ProtectedRoute>
                } />

                {/* Admin */}
                <Route path="/admin" element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                        <AdminDashboard />
                    </ProtectedRoute>
                } />

                {/* Default */}
                <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App