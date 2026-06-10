import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import API from '../../api/axios'

const CustomerDashboard = () => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const [loans, setLoans] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchLoans()
    }, [])

    const fetchLoans = async () => {
        try {
            const res = await API.get('/loans/api/my-loans/')
            setLoans(res.data.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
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
                    </span>
                    <button
                        onClick={() => navigate('/apply-loan')}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                        + Apply Loan
                    </button>
                    <button
                        onClick={handleLogout}
                        className="text-sm text-red-500 hover:underline">
                        Logout
                    </button>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 py-8">

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <p className="text-gray-500 text-sm">Total Loans</p>
                        <p className="text-2xl font-bold text-blue-600">{loans.length}</p>
                    </div>
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <p className="text-gray-500 text-sm">Active Loans</p>
                        <p className="text-2xl font-bold text-green-600">
                            {loans.filter(l => l.status === 'APPROVED').length}
                        </p>
                    </div>
                    <div className="bg-white rounded-xl p-5 shadow-sm">
                        <p className="text-gray-500 text-sm">Pending</p>
                        <p className="text-2xl font-bold text-yellow-600">
                            {loans.filter(l => l.status === 'PENDING').length}
                        </p>
                    </div>
                </div>

                {/* Loans Table */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">My Loans</h2>

                    {loading ? (
                        <p className="text-gray-500 text-sm">Loading...</p>
                    ) : loans.length === 0 ? (
                        <div className="text-center py-10">
                            <p className="text-gray-500">Koi loan nahi hai abhi.</p>
                            <button
                                onClick={() => navigate('/apply-loan')}
                                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-blue-700">
                                Apply for Loan
                            </button>
                        </div>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-gray-500 border-b">
                                    <th className="pb-3">Type</th>
                                    <th className="pb-3">Amount</th>
                                    <th className="pb-3">Tenure</th>
                                    <th className="pb-3">Rate</th>
                                    <th className="pb-3">Status</th>
                                    <th className="pb-3">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loans.map(loan => (
                                    <tr key={loan.id} className="border-b last:border-0">
                                        <td className="py-3 font-medium">{loan.loan_type}</td>
                                        <td className="py-3">₹{Number(loan.amount).toLocaleString()}</td>
                                        <td className="py-3">{loan.tenure_months} months</td>
                                        <td className="py-3">{loan.interest_rate}%</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(loan.status)}`}>
                                                {loan.status}
                                            </span>
                                        </td>
                                        <td className="py-3">
                                            {loan.status === 'APPROVED' && (
                                                <button
                                                    onClick={() => navigate(`/loan/${loan.id}`)}
                                                    className="text-blue-600 hover:underline text-xs">
                                                    View EMIs
                                                </button>
                                            )}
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

export default CustomerDashboard