import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

const Login = () => {
    const { login } = useAuth()
    const navigate = useNavigate()

    const [form, setForm] = useState({ username: '', password: '' })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
        const res = await API.post('/users/api/login/', form)
        const { access, refresh } = res.data

        const profileRes = await API.get('/users/api/profile/', {
            headers: { Authorization: `Bearer ${access}` }
        })

        const user = profileRes.data.data
        
        // Pehle login karo
        login(user, access, refresh)

        // Thoda wait karo state update ke liye
        await new Promise(resolve => setTimeout(resolve, 100))

        // Tab navigate karo
        if (user.role === 'CUSTOMER') navigate('/dashboard')
        else if (user.role === 'LOAN_OFFICER') navigate('/officer')
        else if (user.role === 'ADMIN') navigate('/admin')

    } catch (err) {
        setError('Invalid username or password')
    } finally {
        setLoading(false)
    }
}

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-md">

                {/* Logo */}
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-blue-600">LoanFlow</h1>
                    <p className="text-gray-500 text-sm mt-1">Loan Management System</p>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-100 text-red-600 px-4 py-2 rounded-lg mb-4 text-sm">
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Username
                        </label>
                        <input
                            type="text"
                            name="username"
                            value={form.username}
                            onChange={handleChange}
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter username"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter password"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-4">
                    Account nahi hai?{' '}
                    <Link to="/register" className="text-blue-600 font-medium hover:underline">
                        Register karo
                    </Link>
                </p>

            </div>
        </div>
    )
}

export default Login