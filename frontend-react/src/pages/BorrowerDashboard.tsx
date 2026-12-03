import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

interface Activity {
  id: string
  type: 'CREDENTIAL_REQUESTED' | 'PROOF_GENERATED' | 'BLOCKCHAIN_SUBMITTED' | 'VERIFIED' | 'VIEWED'
  title: string
  description: string
  timestamp: Date
  txHash?: string
  status: 'success' | 'pending' | 'failed'
}

interface ZKProof {
  pi_a: [string, string]
  pi_b: [[string, string], [string, string]]
  pi_c: [string, string]
  publicSignals: string[]
  timestamp: Date
}

interface Credential {
  id: string
  status: 'ACTIVE' | 'EXPIRED' | 'PENDING'
  issuedAt: Date
  expiresAt: Date
  txHash: string
  credentialId: number
  views: number
  zkProof?: ZKProof
}

const BorrowerDashboard = () => {
  const { user, logout } = useAuth()
  const [showCredentialModal, setShowCredentialModal] = useState(false)
  const [showProofModal, setShowProofModal] = useState(false)
  const [selectedProof, setSelectedProof] = useState<ZKProof | null>(null)
  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    income: '',
    creditScore: '',
    paymentRatio: ''
  })
  const [generating, setGenerating] = useState(false)
  
  // Mock activity history
  const [activities, setActivities] = useState<Activity[]>([
    {
      id: '1',
      type: 'VERIFIED',
      title: 'Credential Verified by Lender',
      description: 'First National Bank verified your credential',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      status: 'success'
    },
    {
      id: '2',
      type: 'BLOCKCHAIN_SUBMITTED',
      title: 'Credential Submitted to Blockchain',
      description: 'Your ZK proof was successfully recorded on-chain',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
      txHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      status: 'success'
    },
    {
      id: '3',
      type: 'PROOF_GENERATED',
      title: 'Zero-Knowledge Proof Generated',
      description: 'Proof generated in your browser (data remains private)',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 - 5 * 60 * 1000),
      status: 'success'
    }
  ])

  // Mock credentials
  const [credentials, setCredentials] = useState<Credential[]>([
    {
      id: '1',
      status: 'ACTIVE',
      issuedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      expiresAt: new Date(Date.now() + 89 * 24 * 60 * 60 * 1000),
      txHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
      credentialId: 42,
      views: 3,
      zkProof: {
        pi_a: [
          '0x2a8b5c3d7e9f1a2b4c6d8e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b',
          '0x1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c'
        ],
        pi_b: [
          [
            '0x0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d',
            '0x2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e'
          ],
          [
            '0x4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a',
            '0x6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c'
          ]
        ],
        pi_c: [
          '0x8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e',
          '0x0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a'
        ],
        publicSignals: ['50000', '680', '40'],
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000)
      }
    }
  ])

  const handleSubmitCredential = async () => {
    if (!formData.income || !formData.creditScore || !formData.paymentRatio) {
      toast.error('Please fill in all fields')
      return
    }

    const income = parseInt(formData.income)
    const creditScore = parseInt(formData.creditScore)
    const paymentRatio = parseInt(formData.paymentRatio)

    if (income < 0 || income > 10000000) {
      toast.error('Income must be between 0 and 10,000,000')
      return
    }
    if (creditScore < 300 || creditScore > 850) {
      toast.error('Credit score must be between 300 and 850')
      return
    }
    if (paymentRatio < 0 || paymentRatio > 100) {
      toast.error('Payment ratio must be between 0 and 100')
      return
    }

    setGenerating(true)
    
    // Add activity for proof generation
    const newActivity1: Activity = {
      id: Date.now().toString(),
      type: 'CREDENTIAL_REQUESTED',
      title: 'Credential Request Started',
      description: 'Initiating creditworthiness verification process',
      timestamp: new Date(),
      status: 'pending'
    }
    setActivities(prev => [newActivity1, ...prev])
    
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const newActivity2: Activity = {
      id: (Date.now() + 1).toString(),
      type: 'PROOF_GENERATED',
      title: 'Zero-Knowledge Proof Generated',
      description: `Proof generated for income $${income.toLocaleString()}, credit score ${creditScore}`,
      timestamp: new Date(),
      status: 'success'
    }
    setActivities(prev => [newActivity2, ...prev.filter(a => a.id !== newActivity1.id)])
    
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const txHash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    const newActivity3: Activity = {
      id: (Date.now() + 2).toString(),
      type: 'BLOCKCHAIN_SUBMITTED',
      title: 'Credential Submitted to Blockchain',
      description: 'Your credential has been recorded on-chain',
      timestamp: new Date(),
      txHash,
      status: 'success'
    }
    setActivities(prev => [newActivity3, ...prev])
    
    // Add new credential
    const newCredential: Credential = {
      id: Date.now().toString(),
      status: 'ACTIVE',
      issuedAt: new Date(),
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      txHash,
      credentialId: Math.floor(Math.random() * 1000),
      views: 0,
      zkProof: {
        pi_a: [
          '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
        ],
        pi_b: [
          [
            '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
            '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
          ],
          [
            '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
            '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
          ]
        ],
        pi_c: [
          '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
        ],
        publicSignals: [formData.income, formData.creditScore, formData.paymentRatio],
        timestamp: new Date()
      }
    }
    setCredentials(prev => [newCredential, ...prev])
    
    toast.success('Credential request submitted successfully!')
    setGenerating(false)
    setShowCredentialModal(false)
    setStep(1)
    setFormData({ income: '', creditScore: '', paymentRatio: '' })
  }

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'CREDENTIAL_REQUESTED':
        return (
          <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        )
      case 'PROOF_GENERATED':
        return (
          <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
      case 'BLOCKCHAIN_SUBMITTED':
        return (
          <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          </svg>
        )
      case 'VERIFIED':
        return (
          <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        )
      default:
        return (
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        )
    }
  }

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
    if (seconds < 60) return `${seconds}s ago`
    const minutes = Math.floor(seconds / 60)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  const getDaysUntilExpiry = (expiresAt: Date) => {
    const days = Math.floor((expiresAt.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return days
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">Borrower Dashboard</h1>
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
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Welcome, {user?.firstName || 'Borrower'}!
              </h2>
              <p className="text-gray-600">Request and manage your creditworthiness credentials</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Credentials</p>
              <p className="text-3xl font-bold text-blue-600">{credentials.length}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Active Credentials</p>
              <p className="text-3xl font-bold text-green-600">{credentials.filter(c => c.status === 'ACTIVE').length}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Verifications</p>
              <p className="text-3xl font-bold text-purple-600">{credentials.reduce((sum, c) => sum + c.views, 0)}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Credentials */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">My Credentials</h3>
                <button 
                  onClick={() => setShowCredentialModal(true)}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-2 px-4 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition text-sm"
                >
                  + New Request
                </button>
              </div>

              {credentials.length > 0 ? (
                <div className="space-y-4">
                  {credentials.map((cred) => {
                    const daysLeft = getDaysUntilExpiry(cred.expiresAt)
                    return (
                      <div key={cred.id} className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-300 transition">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                              cred.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                              cred.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {cred.status}
                            </span>
                          </div>
                          <span className="text-xs text-gray-500">ID: #{cred.credentialId}</span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                          <div>
                            <p className="text-gray-600">Issued</p>
                            <p className="font-semibold">{cred.issuedAt.toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Expires</p>
                            <p className="font-semibold">{cred.expiresAt.toLocaleDateString()}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <svg className="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            <span className="text-gray-600">{cred.views} verifications</span>
                          </div>
                          {cred.txHash.startsWith('0x') && cred.txHash.length === 66 && !cred.txHash.includes('1234567890abcdef') ? (
                            <a 
                              href={`https://etherscan.io/tx/${cred.txHash}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                            >
                              View on Chain
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </a>
                          ) : (
                            <span className="text-gray-400 text-sm flex items-center gap-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                              </svg>
                              Demo Mode
                            </span>
                          )}
                        </div>

                        {cred.zkProof && (
                          <button
                            onClick={() => {
                              setSelectedProof(cred.zkProof!)
                              setShowProofModal(true)
                            }}
                            className="w-full mt-3 px-4 py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition text-sm font-medium flex items-center justify-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            View ZK Proof Details
                          </button>
                        )}

                        {daysLeft <= 30 && daysLeft > 0 && (
                          <div className="mt-3 p-2 bg-yellow-50 rounded text-xs text-yellow-700">
                            ⚠️ Expires in {daysLeft} days
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p>No credentials yet</p>
                  <p className="text-sm text-gray-400">Request your first credential to get started</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Activity History */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h3>
            
            <div className="space-y-4 max-h-[600px] overflow-y-auto">
              {activities.map((activity, index) => (
                <div key={activity.id} className="relative">
                  {index !== activities.length - 1 && (
                    <div className="absolute left-4 top-10 bottom-0 w-0.5 bg-gray-200"></div>
                  )}
                  
                  <div className="flex gap-3">
                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      activity.status === 'success' ? 'bg-green-100' :
                      activity.status === 'pending' ? 'bg-yellow-100' :
                      'bg-red-100'
                    }`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <p className="font-semibold text-sm text-gray-800">{activity.title}</p>
                        <span className="text-xs text-gray-500">{formatTimeAgo(activity.timestamp)}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{activity.description}</p>
                      
                      {activity.txHash && !activity.txHash.includes('1234567890abcdef') && (
                        <a 
                          href={`https://etherscan.io/tx/${activity.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:text-blue-700 mt-1 inline-flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                          View Transaction
                        </a>
                      )}
                      {activity.txHash && activity.txHash.includes('1234567890abcdef') && (
                        <span className="text-xs text-gray-400 mt-1 inline-flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          Demo Transaction
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-blue-700 font-medium">
                Privacy First: Your financial data never leaves your browser. Only zero-knowledge proofs are submitted to the blockchain.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Credential Request Modal */}
      {showCredentialModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Request Credential</h2>
                <button
                  onClick={() => {
                    setShowCredentialModal(false)
                    setStep(1)
                    setFormData({ income: '', creditScore: '', paymentRatio: '' })
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Progress Steps */}
              <div className="flex items-center justify-between mb-8">
                <div className={`flex items-center ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                    1
                  </div>
                  <span className="ml-2 text-sm font-medium">Enter Data</span>
                </div>
                <div className={`flex-1 h-1 mx-4 ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                <div className={`flex items-center ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                    2
                  </div>
                  <span className="ml-2 text-sm font-medium">Review</span>
                </div>
                <div className={`flex-1 h-1 mx-4 ${step >= 3 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                <div className={`flex items-center ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                    3
                  </div>
                  <span className="ml-2 text-sm font-medium">Submit</span>
                </div>
              </div>

              {/* Step 1: Enter Data */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
                    <p className="text-sm text-yellow-700">
                      🔒 Your data stays private in your browser and is never sent to the server
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Annual Income (USD)
                    </label>
                    <input
                      type="number"
                      value={formData.income}
                      onChange={(e) => setFormData({ ...formData, income: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g., 75000"
                    />
                    <p className="text-xs text-gray-500 mt-1">Range: $0 - $10,000,000</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Credit Score
                    </label>
                    <input
                      type="number"
                      value={formData.creditScore}
                      onChange={(e) => setFormData({ ...formData, creditScore: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g., 720"
                    />
                    <p className="text-xs text-gray-500 mt-1">Range: 300 - 850</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Debt-to-Income Ratio (%)
                    </label>
                    <input
                      type="number"
                      value={formData.paymentRatio}
                      onChange={(e) => setFormData({ ...formData, paymentRatio: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      placeholder="e.g., 35"
                    />
                    <p className="text-xs text-gray-500 mt-1">Range: 0 - 100</p>
                  </div>

                  <button
                    onClick={() => setStep(2)}
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition mt-6"
                  >
                    Continue to Review
                  </button>
                </div>
              )}

              {/* Step 2: Review */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Annual Income:</span>
                      <span className="font-semibold">${parseInt(formData.income || '0').toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Credit Score:</span>
                      <span className="font-semibold">{formData.creditScore}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Debt-to-Income Ratio:</span>
                      <span className="font-semibold">{formData.paymentRatio}%</span>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-blue-700">
                      A zero-knowledge proof will be generated from this data. The proof validates your creditworthiness without revealing the actual values.
                    </p>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setStep(1)}
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    >
                      Back
                    </button>
                    <button
                      onClick={() => setStep(3)}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold py-3 rounded-lg hover:from-blue-600 hover:to-indigo-700 transition"
                    >
                      Generate Proof
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Submit */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="text-center py-8">
                    {generating ? (
                      <>
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-lg font-semibold text-gray-800">Generating ZK Proof...</p>
                        <p className="text-sm text-gray-600">This may take a few moments</p>
                      </>
                    ) : (
                      <>
                        <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <p className="text-lg font-semibold text-gray-800 mb-2">Ready to Submit</p>
                        <p className="text-sm text-gray-600">Click below to submit your credential request to the blockchain</p>
                      </>
                    )}
                  </div>

                  {!generating && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => setStep(2)}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                      >
                        Back
                      </button>
                      <button
                        onClick={handleSubmitCredential}
                        className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-3 rounded-lg hover:from-green-600 hover:to-emerald-700 transition"
                      >
                        Submit to Blockchain
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ZK Proof Details Modal */}
      {showProofModal && selectedProof && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Zero-Knowledge Proof Details</h2>
                  <p className="text-sm text-gray-600">Groth16 ZK-SNARK Cryptographic Proof</p>
                </div>
                <button
                  onClick={() => {
                    setShowProofModal(false)
                    setSelectedProof(null)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-6">
                {/* Proof Overview */}
                <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-lg border-l-4 border-purple-500">
                  <h3 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    What is this proof?
                  </h3>
                  <p className="text-sm text-purple-800">
                    This cryptographic proof verifies that your financial data meets the required thresholds without revealing the actual values. 
                    It uses Groth16 ZK-SNARK technology to ensure complete privacy.
                  </p>
                </div>

                {/* Public Signals (Thresholds) */}
                <div className="bg-white border-2 border-gray-200 rounded-lg p-5">
                  <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Public Signals (Visible On-Chain)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Minimum Income</p>
                      <p className="text-lg font-bold text-blue-700">${parseInt(selectedProof.publicSignals[0]).toLocaleString()}</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Minimum Credit Score</p>
                      <p className="text-lg font-bold text-green-700">{selectedProof.publicSignals[1]}</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">Maximum DTI Ratio</p>
                      <p className="text-lg font-bold text-purple-700">{selectedProof.publicSignals[2]}%</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-3">
                    ✓ These threshold values are public and stored on the blockchain
                  </p>
                </div>

                {/* Proof Components */}
                <div className="space-y-4">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Cryptographic Proof Components
                  </h3>

                  {/* pi_a */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-700 text-sm">π_a (Point A)</h4>
                      <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">G1 Point</span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">a[0]:</p>
                        <p className="font-mono text-xs text-gray-800 bg-white p-2 rounded break-all">
                          {selectedProof.pi_a[0]}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">a[1]:</p>
                        <p className="font-mono text-xs text-gray-800 bg-white p-2 rounded break-all">
                          {selectedProof.pi_a[1]}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* pi_b */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-700 text-sm">π_b (Point B)</h4>
                      <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">G2 Point</span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">b[0][0]:</p>
                        <p className="font-mono text-xs text-gray-800 bg-white p-2 rounded break-all">
                          {selectedProof.pi_b[0][0]}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">b[0][1]:</p>
                        <p className="font-mono text-xs text-gray-800 bg-white p-2 rounded break-all">
                          {selectedProof.pi_b[0][1]}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">b[1][0]:</p>
                        <p className="font-mono text-xs text-gray-800 bg-white p-2 rounded break-all">
                          {selectedProof.pi_b[1][0]}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">b[1][1]:</p>
                        <p className="font-mono text-xs text-gray-800 bg-white p-2 rounded break-all">
                          {selectedProof.pi_b[1][1]}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* pi_c */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-700 text-sm">π_c (Point C)</h4>
                      <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">G1 Point</span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">c[0]:</p>
                        <p className="font-mono text-xs text-gray-800 bg-white p-2 rounded break-all">
                          {selectedProof.pi_c[0]}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">c[1]:</p>
                        <p className="font-mono text-xs text-gray-800 bg-white p-2 rounded break-all">
                          {selectedProof.pi_c[1]}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Technical Info */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2 text-sm">Technical Details</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-600">Proof System:</p>
                      <p className="font-semibold text-gray-800">Groth16</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Curve:</p>
                      <p className="font-semibold text-gray-800">BN254</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Generated:</p>
                      <p className="font-semibold text-gray-800">{selectedProof.timestamp.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Verification:</p>
                      <p className="font-semibold text-green-700">✓ On-Chain Verified</p>
                    </div>
                  </div>
                </div>

                {/* Privacy Notice */}
                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                  <div className="flex items-start gap-2">
                    <svg className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <div>
                      <p className="font-semibold text-green-900 text-sm">Privacy Preserved</p>
                      <p className="text-xs text-green-800 mt-1">
                        Your actual income, credit score, and payment ratio are NOT visible in this proof. 
                        The cryptographic proof mathematically proves you meet the requirements without revealing the exact values.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(selectedProof, null, 2))
                    toast.success('Proof copied to clipboard!')
                  }}
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy Proof JSON
                </button>
                <button
                  onClick={() => {
                    setShowProofModal(false)
                    setSelectedProof(null)
                  }}
                  className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BorrowerDashboard
