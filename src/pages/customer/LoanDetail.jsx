import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API from '../../api/axios'

const LoanDetail = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchLoanDetail()
    }, [])

    const fetchLoanDetail = async () => {
        try {
            const res = await API.get(`/loans/api/${id}/Loan-detail/`)
            setData(res.data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const getStatusColor = (status) => {
        if (status === 'PAID') return 'bg-green-100 text-green-700'
        if (status === 'PENDING') return 'bg-yellow-100 text-yellow-700'
        if (status === 'OVERDUE') return 'bg-red-100 text-red-700'
        return 'bg-gray-100 text-gray-700'
    }

    if (loading) return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <p className="text-gray-500">Loading...</p>
        </div>
    )

    if (!data) return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <p className="text-gray-500">Loan not found</p>
        </div>
    )

    const { loan, emi_summary, emi_schedule } = data

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Navbar */}
            <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">LoanFlow</h1>
                <button onClick={() => navigate('/dashboard')}
                    className="text-sm text-gray-500 hover:underline">
                    ← Back to Dashboard
                </button>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

                {/* Loan Info */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Loan Details</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <p className="text-xs text-gray-500">Loan Type</p>
                            <p className="font-semibold text-gray-800">{loan.loan_type}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Amount</p>
                            <p className="font-semibold text-gray-800">₹{Number(loan.amount).toLocaleString()}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Interest Rate</p>
                            <p className="font-semibold text-gray-800">{loan.interest_rate}% p.a.</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Tenure</p>
                            <p className="font-semibold text-gray-800">{loan.tenure_months} months</p>
                        </div>
                    </div>
                </div>

                {/* EMI Summary */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white rounded-2xl shadow-sm p-5">
                        <p className="text-gray-500 text-sm">Monthly EMI</p>
                        <p className="text-2xl font-bold text-blue-600">
                            ₹{Number(emi_summary.monthly_emi).toLocaleString()}
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl shadow-sm p-5">
                        <p className="text-gray-500 text-sm">Total Installments</p>
                        <p className="text-2xl font-bold text-gray-800">
                            {emi_summary.total_installments}
                        </p>
                    </div>
                </div>

                {/* EMI Schedule */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">EMI Schedule</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-gray-500 border-b">
                                    <th className="pb-3">#</th>
                                    <th className="pb-3">Due Date</th>
                                    <th className="pb-3">EMI Amount</th>
                                    <th className="pb-3">Principal</th>
                                    <th className="pb-3">Interest</th>
                                    <th className="pb-3">Status</th>
                                    <th className="pb-3">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {emi_schedule.map((emi) => (
                                    <tr key={emi.installment_number} className="border-b last:border-0">
                                        <td className="py-3">{emi.installment_number}</td>
                                        <td className="py-3">{emi.due_date}</td>
                                        <td className="py-3 font-medium">₹{Number(emi.amount).toLocaleString()}</td>
                                        <td className="py-3">₹{Number(emi.principal_component).toLocaleString()}</td>
                                        <td className="py-3">₹{Number(emi.interest_component).toLocaleString()}</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(emi.status)}`}>
                                                {emi.status}
                                            </span>
                                        </td>
                                        <td className="py-3">
                                            {emi.status === 'PENDING' && (
                                                <button
                                                    onClick={() => navigate(`/pay-emi/${id}/${emi.installment_number}`)}
                                                    className="text-blue-600 hover:underline text-xs">
                                                    Pay Now
                                                </button>
                                            )}
                                            {emi.status === 'PAID' && (
                                                <span className="text-green-600 text-xs">✓ Paid</span>
                                            )}
                                            {emi.status === 'OVERDUE' && (
                                                <button
                                                    onClick={() => navigate(`/pay-emi/${id}/${emi.installment_number}`)}
                                                    className="text-red-600 hover:underline text-xs">
                                                    Pay Now
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default LoanDetail