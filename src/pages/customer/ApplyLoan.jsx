import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API from '../../api/axios'

const LOAN_TYPES = [
    { value: 'PERSONAL', label: 'Personal Loan', rate: '12%' },
    { value: 'HOME', label: 'Home Loan', rate: '8.5%' },
    { value: 'BUSINESS', label: 'Business Loan', rate: '14%' },
]

const ApplyLoan = () => {
    const navigate = useNavigate()
    const [form, setForm] = useState({
        loan_type: 'PERSONAL',
        amount: '',
        tenure_months: '',
        purpose: '',
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const selectedLoan = LOAN_TYPES.find(l => l.value === form.loan_type)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess('')
        try {
            await API.post('/loans/api/apply/', form)
            setSuccess('Loan application submitted successfully!')
            setTimeout(() => navigate('/dashboard'), 1500)
        } catch (err) {
            setError(err.response?.data?.errors || 'Something went wrong')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Navbar */}
            <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">LoanFlow</h1>
                <button
                    onClick={() => navigate('/dashboard')}
                    className="text-sm text-gray-500 hover:underline">
                    ← Back to Dashboard
                </button>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-8">
                <div className="bg-white rounded-2xl shadow-sm p-8">

                    <h2 className="text-2xl font-bold text-gray-800 mb-1">Apply for Loan</h2>
                    <p className="text-gray-500 text-sm mb-6">Fill the form below to apply</p>

                    {error && (
                        <div className="bg-red-100 text-red-600 px-4 py-2 rounded-lg mb-4 text-sm">
                            {typeof error === 'object' ? JSON.stringify(error) : error}
                        </div>
                    )}

                    {success && (
                        <div className="bg-green-100 text-green-600 px-4 py-2 rounded-lg mb-4 text-sm">
                            {success}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Loan Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Loan Type
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                                {LOAN_TYPES.map(type => (
                                    <div
                                        key={type.value}
                                        onClick={() => setForm({ ...form, loan_type: type.value })}
                                        className={`border-2 rounded-xl p-3 cursor-pointer text-center transition ${
                                            form.loan_type === type.value
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}>
                                        <p className="text-sm font-medium text-gray-800">{type.label}</p>
                                        <p className="text-xs text-blue-600 mt-1">{type.rate} p.a.</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Selected rate info */}
                        <div className="bg-blue-50 rounded-lg px-4 py-3 text-sm text-blue-700">
                            Selected: <strong>{selectedLoan?.label}</strong> at <strong>{selectedLoan?.rate}</strong> per annum
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Loan Amount (₹)
                            </label>
                            <input
                                type="number"
                                name="amount"
                                value={form.amount}
                                onChange={handleChange}
                                required
                                min="1000"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g. 50000"
                            />
                        </div>

                        {/* Tenure */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tenure (Months)
                            </label>
                            <select
                                name="tenure_months"
                                value={form.tenure_months}
                                onChange={handleChange}
                                required
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="">Select tenure</option>
                                <option value="6">6 Months</option>
                                <option value="12">12 Months</option>
                                <option value="24">24 Months</option>
                                <option value="36">36 Months</option>
                                <option value="48">48 Months</option>
                                <option value="60">60 Months</option>
                            </select>
                        </div>

                        {/* Purpose */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Purpose
                            </label>
                            <textarea
                                name="purpose"
                                value={form.purpose}
                                onChange={handleChange}
                                required
                                rows={3}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Loan lene ka reason batao..."
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50">
                            {loading ? 'Submitting...' : 'Submit Application'}
                        </button>

                    </form>
                </div>
            </div>
        </div>
    )
}

export default ApplyLoan