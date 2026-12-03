// Blockchain Service - Connects all three roles through shared blockchain state

interface Attestation {
  id: string
  borrowerAddress: string
  bankId: string
  income: number
  creditScore: number
  paymentRatio: number
  issuedAt: Date
  signature: string
}

interface Credential {
  id: string
  borrowerAddress: string
  credentialId: number
  status: 'ACTIVE' | 'EXPIRED' | 'PENDING'
  issuedAt: Date
  expiresAt: Date
  txHash: string
  views: number
  attestationId?: string
}

interface Verification {
  id: string
  credentialId: string
  lenderAddress: string
  timestamp: Date
  result: 'VERIFIED' | 'NOT_FOUND'
}

// In-memory blockchain state (simulates smart contract storage)
class BlockchainState {
  private attestations: Map<string, Attestation> = new Map()
  private credentials: Map<string, Credential[]> = new Map()
  private verifications: Verification[] = []

  // BANK: Create attestation for borrower
  createAttestation(attestation: Attestation): void {
    this.attestations.set(attestation.id, attestation)
    console.log('✅ Bank attestation created:', attestation.id)
  }

  // BANK: Get all attestations by bank
  getAttestationsByBank(bankId: string): Attestation[] {
    return Array.from(this.attestations.values()).filter(a => a.bankId === bankId)
  }

  // BORROWER: Get attestation for address
  getAttestationForBorrower(borrowerAddress: string): Attestation | undefined {
    return Array.from(this.attestations.values()).find(
      a => a.borrowerAddress.toLowerCase() === borrowerAddress.toLowerCase()
    )
  }

  // BORROWER: Submit credential to blockchain
  submitCredential(credential: Credential): void {
    const existing = this.credentials.get(credential.borrowerAddress) || []
    this.credentials.set(credential.borrowerAddress, [...existing, credential])
    console.log('✅ Credential submitted to blockchain:', credential.txHash)
  }

  // LENDER: Verify credential for borrower
  verifyCredential(borrowerAddress: string, lenderAddress: string): {
    found: boolean
    credential?: Credential
  } {
    const creds = this.credentials.get(borrowerAddress.toLowerCase()) || []
    const activeCredential = creds.find(c => c.status === 'ACTIVE')

    if (activeCredential) {
      // Increment view count
      activeCredential.views++
      
      // Record verification
      this.verifications.push({
        id: Date.now().toString(),
        credentialId: activeCredential.id,
        lenderAddress,
        timestamp: new Date(),
        result: 'VERIFIED'
      })

      console.log('✅ Lender verified credential:', activeCredential.id)
      return { found: true, credential: activeCredential }
    }

    return { found: false }
  }

  // Get credentials for borrower
  getCredentialsForBorrower(borrowerAddress: string): Credential[] {
    return this.credentials.get(borrowerAddress.toLowerCase()) || []
  }

  // Get all verifications for a credential
  getVerificationsForCredential(credentialId: string): Verification[] {
    return this.verifications.filter(v => v.credentialId === credentialId)
  }

  // Get stats
  getStats() {
    return {
      totalAttestations: this.attestations.size,
      totalCredentials: Array.from(this.credentials.values()).reduce((sum, arr) => sum + arr.length, 0),
      totalVerifications: this.verifications.length,
      activeCredentials: Array.from(this.credentials.values())
        .flat()
        .filter(c => c.status === 'ACTIVE').length
    }
  }
}

// Singleton instance
const blockchainState = new BlockchainState()

// Export service functions
export const blockchainService = {
  // Bank functions
  createAttestation: (data: Omit<Attestation, 'id' | 'issuedAt' | 'signature'>) => {
    const attestation: Attestation = {
      ...data,
      id: `ATT-${Date.now()}`,
      issuedAt: new Date(),
      signature: '0x' + Array.from({ length: 130 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
    }
    blockchainState.createAttestation(attestation)
    return attestation
  },

  getAttestationsByBank: (bankId: string) => {
    return blockchainState.getAttestationsByBank(bankId)
  },

  // Borrower functions
  getAttestationForBorrower: (borrowerAddress: string) => {
    return blockchainState.getAttestationForBorrower(borrowerAddress)
  },

  submitCredential: (data: Omit<Credential, 'id' | 'txHash' | 'views'>) => {
    const credential: Credential = {
      ...data,
      id: `CRED-${Date.now()}`,
      txHash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      views: 0
    }
    blockchainState.submitCredential(credential)
    return credential
  },

  getCredentialsForBorrower: (borrowerAddress: string) => {
    return blockchainState.getCredentialsForBorrower(borrowerAddress)
  },

  // Lender functions
  verifyCredential: (borrowerAddress: string, lenderAddress: string) => {
    return blockchainState.verifyCredential(borrowerAddress, lenderAddress)
  },

  // Stats
  getStats: () => {
    return blockchainState.getStats()
  }
}

export type { Attestation, Credential, Verification }
