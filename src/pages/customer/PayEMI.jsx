import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import API from '../../api/axios'

const PayEMI = () => {
    const { loanId, emiNumber } = useParams()
    const navigate = useNavigate()
    const [emi, setEmi] = useState(null)
    const [loading, setLoading] = useState(true)
    const [paymentMode, setPaymentMode] = useState('ONLINE')
    const [transactionRef, setTransactionRef] = useState('')
    const [paying, setPaying] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchEMI()
    }, [])

    const fetchEMI = async () => {
        try {
            const res = await API.get(`/loans/api/${loanId}/Loan-detail/`)
            const schedule = res.data.emi_schedule
            const found = schedule.find(e => e.installment_number === parseInt(emiNumber))
            setEmi(found)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    // Offline payment — CASH/CHEQUE
    const handleOfflinePayment = async () => {
        setPaying(true)
        setError('')
        try {
            await API.post('/payments/api/emi/pay/offline/', {
                emi_id: emi.id || emi.loan,
                paid_amount: emi.amount,
                payment_mode: paymentMode,
                transaction_ref: transactionRef
            })
            navigate(`/loan/${loanId}`)
        } catch (err) {
            setError(err.response?.data?.message || 'Payment failed')
        } finally {
            setPaying(false)
        }
    }

    // Online payment — Razorpay
    const handleOnlinePayment = async () => {
        setPaying(true)
        setError('')
        try {
            const res = await API.post('/payments/api/emi/pay/online/create-order/', {
                emi_id: emi.id || emi.loan
            })

            const { razorpay_order_id, amount, currency, key_id } = res.data

            const options = {
                key: key_id,
                amount: amount,
                currency: currency,
                order_id: razorpay_order_id,
                name: 'LoanFlow',
                description: `EMI #${emiNumber} Payment`,
                prefill: { name: 'Customer', email: 'customer@example.com' },
                theme: { color: '#2563EB' },
                handler: async (response) => {
                    try {
                        await API.post('/payments/api/emi/pay/online/confirm/', {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature
                        })
                        navigate(`/loan/${loanId}`)
                    } catch (err) {
                        setError('Payment verification failed')
                    }
                },
                modal: {
                    ondismiss: () => setPaying(false)
                }
            }

            const rzp = new window.Razorpay(options)
            rzp.open()

        } catch (err) {
            setError(err.response?.data?.message || 'Order creation failed')
            setPaying(false)
        }
    }

    if (loading) return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <p className="text-gray-500">Loading...</p>
        </div>
    )

    if (!emi) return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <p className="text-gray-500">EMI not found</p>
        </div>
    )

    return (
        <div className="min-h-screen bg-gray-100">

            {/* Navbar */}
            <div className="bg-white shadow px-6 py-4 flex justify-between items-center">
                <h1 className="text-xl font-bold text-blue-600">LoanFlow</h1>
                <button onClick={() => navigate(`/loan/${loanId}`)}
                    className="text-sm text-gray-500 hover:underline">
                    ← Back to EMI Schedule
                </button>
            </div>

            <div className="max-w-lg mx-auto px-4 py-8">
                <div className="bg-white rounded-2xl shadow-sm p-8">

                    <h2 className="text-2xl font-bold text-gray-800 mb-1">Pay EMI</h2>
                    <p className="text-gray-500 text-sm mb-6">Installment #{emiNumber}</p>

                    {/* EMI Info */}
                    <div className="bg-blue-50 rounded-xl p-5 mb-6">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                                <p className="text-gray-500">EMI Amount</p>
                                <p className="text-xl font-bold text-blue-600">
                                    ₹{Number(emi.amount).toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-gray-500">Due Date</p>
                                <p className="font-semibold text-gray-800">{emi.due_date}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Principal</p>
                                <p className="font-medium">₹{Number(emi.principal_component).toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-gray-500">Interest</p>
                                <p className="font-medium">₹{Number(emi.interest_component).toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-100 text-red-600 px-4 py-2 rounded-lg mb-4 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Payment Mode */}
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Payment Mode
                        </label>
                        <div className="grid grid-cols-3 gap-3">
                            {['ONLINE', 'CASH', 'CHEQUE'].map(mode => (
                                <div key={mode}
                                    onClick={() => setPaymentMode(mode)}
                                    className={`border-2 rounded-xl p-3 cursor-pointer text-center transition ${
                                        paymentMode === mode
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}>
                                    <p className="text-sm font-medium">{mode}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Transaction Ref — CASH/CHEQUE ke liye */}
                    {paymentMode !== 'ONLINE' && (
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Transaction Reference (Optional)
                            </label>
                            <input
                                type="text"
                                value={transactionRef}
                                onChange={(e) => setTransactionRef(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Cheque no. ya transaction ID"
                            />
                        </div>
                    )}

                    {/* Pay Button */}
                    <button
                        onClick={paymentMode === 'ONLINE' ? handleOnlinePayment : handleOfflinePayment}
                        disabled={paying}
                        className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50">
                        {paying ? 'Processing...' : `Pay ₹${Number(emi.amount).toLocaleString()} via ${paymentMode}`}
                    </button>

                </div>
            </div>
        </div>
    )
}

export default PayEMI