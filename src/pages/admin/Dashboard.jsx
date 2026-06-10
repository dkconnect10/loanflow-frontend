import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/axios'

const AdminDashboard = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [stats, setStats] = useState(null)
    const [loans, setLoans] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [statsRes, loansRes] = await Promise.all([
                API.get('/loans/api/admin/dashboard/'),
                API.get('/loans/api/all/')
            ])
            setStats(statsRes.data)
            setLoans(loansRes.data.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const getStatusColor = (status) => {
        if (status === 'APPROVED') return 'bg-green-100 text-green-700'
        if (status === 'PENDING') return 'bg-yellow-100 text-yellow-700'
        if (status === 'REJECTED') return 'bg-red-100 text-red-700'
        return 'bg-gray-100 text-gray-700'
    }

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Navbar */}
            <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">LoanFlow</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                        Hello, <strong>{user?.first_name}</strong>
                        <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                            Admin
                        </span>
                    </span>
                    <button onClick={() => { logout(); navigate('/login') }}
                        className="text-sm text-red-500 hover:underline">
                        Logout
                    </button>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-8">

                {/* Stats */}
                {stats && (
                    <div className="grid grid-cols-4 gap-4 mb-8">
                        <div className="bg-white rounded-xl p-5 shadow-sm">
                            <p className="text-gray-500 text-sm">Total Loans</p>
                            <p className="text-2xl font-bold text-blue-600">{stats.total_loans}</p>
                        </div>
                        <div className="bg-white rounded-xl p-5 shadow-sm">
                            <p className="text-gray-500 text-sm">Approved</p>
                            <p className="text-2xl font-bold text-green-600">{stats.approved_loans}</p>
                        </div>
                        <div className="bg-white rounded-xl p-5 shadow-sm">
                            <p className="text-gray-500 text-sm">Pending</p>
                            <p className="text-2xl font-bold text-yellow-600">{stats.pending_loans}</p>
                        </div>
                        <div className="bg-white rounded-xl p-5 shadow-sm">
                            <p className="text-gray-500 text-sm">Rejected</p>
                            <p className="text-2xl font-bold text-red-600">{stats.rejected_loans}</p>
                        </div>
                    </div>
                )}

                {/* All Loans Table */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">All Loans</h2>

                    {loading ? (
                        <p className="text-gray-500 text-sm">Loading...</p>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-gray-500 border-b">
                                    <th className="pb-3">Customer</th>
                                    <th className="pb-3">Type</th>
                                    <th className="pb-3">Amount</th>
                                    <th className="pb-3">Tenure</th>
                                    <th className="pb-3">Rate</th>
                                    <th className="pb-3">Status</th>
                                    <th className="pb-3">Applied</th>
                                    <th className="pb-3">Reviewed By</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loans.map(loan => (
                                    <tr key={loan.id} className="border-b last:border-0">
                                        <td className="py-3">
                                            <p className="font-medium">{loan.customer?.first_name} {loan.customer?.last_name}</p>
                                            <p className="text-xs text-gray-400">@{loan.customer?.username}</p>
                                        </td>
                                        <td className="py-3">{loan.loan_type}</td>
                                        <td className="py-3">₹{Number(loan.amount).toLocaleString()}</td>
                                        <td className="py-3">{loan.tenure_months}m</td>
                                        <td className="py-3">{loan.interest_rate}%</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(loan.status)}`}>
                                                {loan.status}
                                            </span>
                                        </td>
                                        <td className="py-3 text-xs text-gray-500">
                                            {new Date(loan.applied_at).toLocaleDateString()}
                                        </td>
                                        <td className="py-3 text-xs text-gray-500">
                                            {loan.reviewed_by?.username || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AdminDashboard