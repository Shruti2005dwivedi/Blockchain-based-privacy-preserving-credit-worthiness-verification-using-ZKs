import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { blockchainService, Attestation } from '../services/blockchainService'

const BankDashboard = () => {
  const { user, logout } = useAuth()
  const [showAttestationModal, setShowAttestationModal] = useState(false)
  const [formData, setFormData] = useState({
    borrowerAddress: '',
    income: '',
    creditScore: '',
    paymentRatio: ''
  })
  const [creating, setCreating] = useState(false)
  const [attestations, setAttestations] = useState<Attestation[]>([])

  useEffect(() => {
    if (user?.id) {
      const userAttestations = blockchainService.getAttestationsByBank(user.id)
      setAttestations(userAttestations)
    }
  }, [user])

  const handleCreateAttestation = async () => {
    if (!formData.borrowerAddress || !formData.income || !formData.creditScore || !formData.paymentRatio) {
      toast.error('Please fill in all fields')
      return
    }

    if (!formData.borrowerAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast.error('Invalid Ethereum address')
      return
    }

    setCreating(true)
    
    // Simulate attestation creation
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    const attestation = blockchainService.createAttestation({
      borrowerAddress: formData.borrowerAddress,
      bankId: user!.id,
      income: parseInt(formData.income),
      creditScore: parseInt(formData.creditScore),
      paymentRatio: parseInt(formData.paymentRatio)
    })

    setAttestations([attestation, ...attestations])
    
    toast.success(`Financial data attestation created for ${formData.borrowerAddress.substring(0, 10)}...!`)
    setCreating(false)
    setShowAttestationModal(false)
    setFormData({
      borrowerAddress: '',
      income: '',
      creditScore: '',
      paymentRatio: ''
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-green-600">Bank Dashboard</h1>
            <p className="text-sm text-gray-600">{user?.email}</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Bank Portal</h2>
              <p className="text-gray-600">Attest and verify borrower financial data</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Attestations Issued</p>
              <p className="text-3xl font-bold text-green-600">{attestations.length}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Active Attestations</p>
              <p className="text-3xl font-bold text-blue-600">{attestations.length}</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Borrowers</p>
              <p className="text-3xl font-bold text-orange-600">{new Set(attestations.map(a => a.borrowerAddress)).size}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Issue Financial Data Attestation</h3>
            <p className="text-gray-600 mb-4">
              Verify and attest borrower financial data. Attestations are digitally signed and stored securely.
            </p>
            <button 
              onClick={() => setShowAttestationModal(true)}
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-green-600 hover:to-emerald-700 transition"
            >
              Create Attestation
            </button>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Attestations</h3>
            {attestations.length > 0 ? (
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {attestations.slice(0, 5).map((att) => (
                  <div key={att.id} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-mono text-gray-600">
                        {att.borrowerAddress.substring(0, 10)}...{att.borrowerAddress.substring(38)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {att.issuedAt.toLocaleDateString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500">Income:</span>
                        <p className="font-semibold">${att.income.toLocaleString()}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Score:</span>
                        <p className="font-semibold">{att.creditScore}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Ratio:</span>
                        <p className="font-semibold">{att.paymentRatio}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No attestations issued yet</p>
                <p className="text-sm text-gray-400">Create your first attestation to get started</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 bg-green-50 border-l-4 border-green-500 p-4 rounded">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700 font-medium">
                Attestations you create can be used by borrowers to generate zero-knowledge proofs for lenders. Your digital signature verifies the data authenticity.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Attestation Modal */}
      {showAttestationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Create Financial Attestation</h2>
                <button
                  onClick={() => {
                    setShowAttestationModal(false)
                    setFormData({
                      borrowerAddress: '',
                      income: '',
                      creditScore: '',
                      paymentRatio: ''
                    })
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
                <p className="text-sm text-green-700">
                  As a bank, you are attesting to the accuracy of this financial data. This attestation will be digitally signed and can be used by the borrower to generate zero-knowledge proofs.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Borrower Ethereum Address
                  </label>
                  <input
                    type="text"
                    value={formData.borrowerAddress}
                    onChange={(e) => setFormData({ ...formData, borrowerAddress: e.target.value })}
                    placeholder="0x..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verified Annual Income (USD)
                  </label>
                  <input
                    type="number"
                    value={formData.income}
                    onChange={(e) => setFormData({ ...formData, income: e.target.value })}
                    placeholder="e.g., 75000"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verified Credit Score
                  </label>
                  <input
                    type="number"
                    value={formData.creditScore}
                    onChange={(e) => setFormData({ ...formData, creditScore: e.target.value })}
                    placeholder="e.g., 720"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verified Debt-to-Income Ratio (%)
                  </label>
                  <input
                    type="number"
                    value={formData.paymentRatio}
                    onChange={(e) => setFormData({ ...formData, paymentRatio: e.target.value })}
                    placeholder="e.g., 35"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  />
                </div>

                {creating ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Creating attestation...</p>
                  </div>
                ) : (
                  <button
                    onClick={handleCreateAttestation}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 rounded-lg hover:from-green-600 hover:to-emerald-700 transition mt-6"
                  >
                    Issue Attestation
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BankDashboard
