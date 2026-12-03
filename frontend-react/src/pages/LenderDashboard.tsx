import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'
import { blockchainService } from '../services/blockchainService'

const LenderDashboard = () => {
  const { user, logout } = useAuth()
  const [address, setAddress] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<any>(null)

  const handleVerify = async () => {
    if (!address || !address.match(/^0x[a-fA-F0-9]{40}$/)) {
      toast.error('Please enter a valid Ethereum address')
      return
    }

    setVerifying(true)
    setVerificationResult(null)

    // Simulate blockchain verification
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Use real blockchain service
    const result = blockchainService.verifyCredential(address, user!.walletAddress || user!.id)

    if (result.found && result.credential) {
      setVerificationResult({
        hasCredential: true,
        credentialId: result.credential.credentialId,
        issuedAt: result.credential.issuedAt.toLocaleDateString(),
        expiresAt: result.credential.expiresAt.toLocaleDateString(),
        status: result.credential.status,
        txHash: result.credential.txHash,
        views: result.credential.views
      })
      toast.success('Credential verified successfully!')
    } else {
      setVerificationResult({
        hasCredential: false
      })
      toast.error('No valid credential found for this address')
    }

    setVerifying(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-purple-600">Lender Dashboard</h1>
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
            <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Lender Portal</h2>
              <p className="text-gray-600">Verify borrower credentials without accessing private data</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Verifications Performed</p>
              <p className="text-3xl font-bold text-purple-600">0</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Approved</p>
              <p className="text-3xl font-bold text-green-600">0</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Rejected</p>
              <p className="text-3xl font-bold text-red-600">0</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Verify Borrower Credential</h3>
          <p className="text-gray-600 mb-4">
            Enter a borrower's Ethereum address to verify their creditworthiness credential on-chain.
          </p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Borrower Ethereum Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="0x..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
              />
            </div>
            
            <button 
              onClick={handleVerify}
              disabled={verifying}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 rounded-lg hover:from-purple-600 hover:to-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {verifying ? 'Verifying...' : 'Verify Credential'}
            </button>
          </div>

          {/* Verification Result */}
          {verificationResult && (
            <div className="mt-6 border-t pt-6">
              <h4 className="font-semibold text-gray-800 mb-4">Verification Result</h4>
              
              {verificationResult.hasCredential ? (
                <div className="space-y-4">
                  <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded">
                    <div className="flex items-center">
                      <svg className="w-6 h-6 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="font-semibold text-green-800">Credential Verified ✓</p>
                        <p className="text-sm text-green-700">This borrower has a valid creditworthiness credential</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-gray-600 font-medium">Credential ID:</span>
                      <span className="font-mono text-sm">{verificationResult.credentialId}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-gray-600 font-medium">Status:</span>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        verificationResult.status === 'ACTIVE' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {verificationResult.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-gray-600 font-medium">Issued:</span>
                      <span className="text-sm">{verificationResult.issuedAt}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-200">
                      <span className="text-gray-600 font-medium">Expires:</span>
                      <span className="text-sm">{verificationResult.expiresAt}</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-gray-600 font-medium">Transaction:</span>
                      <a 
                        href={`https://etherscan.io/tx/${verificationResult.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-600 hover:text-purple-700 text-sm font-mono truncate max-w-xs"
                      >
                        {verificationResult.txHash.substring(0, 20)}...
                      </a>
                    </div>
                  </div>

                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="text-sm text-purple-800">
                      <strong>What this means:</strong> The borrower has proven they meet the creditworthiness requirements without revealing their actual financial data (income, credit score, debt ratio). The zero-knowledge proof has been verified on the blockchain.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                  <div className="flex items-center">
                    <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="font-semibold text-red-800">No Valid Credential Found</p>
                      <p className="text-sm text-red-700">This address does not have an active creditworthiness credential</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 p-4 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-800 font-medium">
              🔒 Privacy Protected: You'll see verification status without accessing the borrower's private financial data.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LenderDashboard
