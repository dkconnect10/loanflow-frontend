import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/axios'

const OfficerDashboard = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [loans, setLoans] = useState([])
    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState(null)

    useEffect(() => {
        fetchPendingLoans()
    }, [])

    const fetchPendingLoans = async () => {
        try {
            const res = await API.get('/loans/api/pending/')
            setLoans(res.data.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleApprove = async (id) => {
        setActionLoading(id + '_approve')
        try {
            await API.post(`/loans/api/${id}/approve/`)
            setLoans(loans.filter(l => l.id !== id))
        } catch (err) {
            console.error(err)
        } finally {
            setActionLoading(null)
        }
    }

    const handleReject = async (id) => {
        setActionLoading(id + '_reject')
        try {
            await API.post(`/loans/api/${id}/reject/`)
            setLoans(loans.filter(l => l.id !== id))
        } catch (err) {
            console.error(err)
        } finally {
            setActionLoading(null)
        }
    }

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Navbar */}
            <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">LoanFlow</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                        Hello, <strong>{user?.first_name}</strong>
                        <span className="ml-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                            Loan Officer
                        </span>
                    </span>
                    <button onClick={() => { logout(); navigate('/login') }}
                        className="text-sm text-red-500 hover:underline">
                        Logout
                    </button>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 py-8">

                {/* Stats */}
                <div className="grid grid-cols-1 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <p className="text-gray-500 text-sm">Pending Loans</p>
                        <p className="text-2xl font-bold text-yellow-600">{loans.length}</p>
                    </div>
                </div>

                {/* Pending Loans */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Pending Loan Applications</h2>

                    {loading ? (
                        <p className="text-gray-500 text-sm">Loading...</p>
                    ) : loans.length === 0 ? (
                        <div className="text-center py-10">
                            <p className="text-gray-500">Koi pending loan nahi hai.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {loans.map(loan => (
                                <div key={loan.id}
                                    className="border border-gray-200 rounded-xl p-5">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold text-gray-800">
                                                {loan.customer?.first_name} {loan.customer?.last_name}
                                            </p>
                                            <p className="text-sm text-gray-500">@{loan.customer?.username}</p>
                                            <div className="flex gap-4 mt-2 text-sm text-gray-600">
                                                <span>Type: <strong>{loan.loan_type}</strong></span>
                                                <span>Amount: <strong>₹{Number(loan.amount).toLocaleString()}</strong></span>
                                                <span>Tenure: <strong>{loan.tenure_months} months</strong></span>
                                                <span>Rate: <strong>{loan.interest_rate}%</strong></span>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Purpose: {loan.purpose}
                                            </p>
                                            <p className="text-xs text-gray-400 mt-1">
                                                Applied: {new Date(loan.applied_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleApprove(loan.id)}
                                                disabled={actionLoading === loan.id + '_approve'}
                                                className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-600 disabled:opacity-50">
                                                {actionLoading === loan.id + '_approve' ? 'Approving...' : 'Approve'}
                                            </button>
                                            <button
                                                onClick={() => handleReject(loan.id)}
                                                disabled={actionLoading === loan.id + '_reject'}
                                                className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-600 disabled:opacity-50">
                                                {actionLoading === loan.id + '_reject' ? 'Rejecting...' : 'Reject'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default OfficerDashboard