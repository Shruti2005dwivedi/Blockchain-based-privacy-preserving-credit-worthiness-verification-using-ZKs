# 🔐 Blockchain-Based Privacy-Preserving Creditworthiness Verification using Zero-Knowledge Proofs

A complete end-to-end system for verifying creditworthiness without revealing sensitive financial information, built using Zero-Knowledge Proofs (ZKPs), Ethereum smart contracts, and modern web technologies.

---

## 🌟 Key Features

### 🔒 Privacy-First Design
- **Zero-Knowledge Proofs**: Borrowers prove creditworthiness without revealing actual income, credit score, or debt-to-income ratio
- **Local Computation**: All sensitive data processing happens in the browser
- **No Data Storage**: Private financial information never leaves the user's device

### ⛓️ Blockchain Integration
- **Smart Contracts**: Solidity contracts for credential verification and management
- **Soulbound Tokens (SBTs)**: Non-transferable credentials bound to borrower wallets
- **Groth16 ZK-SNARKs**: Cryptographic proof system for efficient on-chain verification

### 🎨 Role-Based Dashboards
1. **Borrower Dashboard** (Blue Theme)
   - Request credentials with private financial data
   - View ZK proof details with cryptographic components
   - Track activity history with real-time updates
   - Monitor verification counts

2. **Bank Dashboard** (Green Theme)
   - Create financial attestations
   - Issue credentials to borrowers
   - View attestation history

3. **Lender Dashboard** (Purple Theme)
   - Verify borrower credentials
   - View verification results without accessing private data
   - Check credential status and expiry

4. **Admin Dashboard** (Red Theme)
   - Manage system issuers
   - View analytics and statistics
   - Monitor system health

### ✨ User Experience
- Professional UI with TailwindCSS
- Real-time activity feeds
- Interactive proof visualization
- Demo mode for testing without blockchain
- Responsive design for desktop and mobile

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + TypeScript)             │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐            │
│  │  Borrower  │  │    Bank    │  │   Lender   │            │
│  │ Dashboard  │  │ Dashboard  │  │ Dashboard  │            │
│  └────────────┘  └────────────┘  └────────────┘            │
│         │                │                │                  │
│         └────────────────┴────────────────┘                 │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
                ┌──────────┴──────────┐
                │                     │
        ┌───────▼────────┐    ┌──────▼─────────┐
        │  Backend API   │    │   ZK Proof     │
        │  (Express +    │    │   Generator    │
        │   Prisma)      │    │  (snarkjs +    │
        └───────┬────────┘    │   Circom)      │
                │             └────────────────┘
                │
        ┌───────▼────────┐
        │   SQLite DB    │
        └────────────────┘
                │
        ┌───────▼─────────────────────────────┐
        │      Ethereum Blockchain            │
        │  ┌─────────────────────────────┐   │
        │  │  CreditworthinessRegistry   │   │
        │  │  (Smart Contract)           │   │
        │  └─────────────────────────────┘   │
        │  ┌─────────────────────────────┐   │
        │  │  CredentialSBT              │   │
        │  │  (Soulbound Token)          │   │
        │  └─────────────────────────────┘   │
        │  ┌─────────────────────────────┐   │
        │  │  Groth16Verifier            │   │
        │  │  (ZK Proof Verifier)        │   │
        │  └─────────────────────────────┘   │
        └─────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ 
- npm or yarn
- MetaMask browser extension (for blockchain interaction)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Shruti2005dwivedi/Blockchain-based-privacy-preserving-credit-worthiness-verification-using-ZKs.git
cd blockchain-zkp-creditworthiness
```

2. **Install dependencies**
```bash
# Install blockchain dependencies
cd blockchain
npm install

# Install backend dependencies
cd ../backend
npm install

# Install frontend dependencies
cd ../frontend-react
npm install
```

3. **Set up environment variables**
```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your configuration

# Frontend
cd ../frontend-react
# Configure blockchain contract addresses in src/services/blockchainService.ts
```

4. **Start the blockchain node**
```bash
cd blockchain
npm run node
```

5. **Deploy smart contracts** (in a new terminal)
```bash
cd blockchain
npm run deploy:local
```

6. **Start the backend server** (in a new terminal)
```bash
cd backend
npm run dev
```

7. **Start the frontend** (in a new terminal)
```bash
cd frontend-react
npm run dev
```

8. **Open your browser**
```
http://localhost:5173
```

---

## 📁 Project Structure

```
blockchain-zkp-creditworthiness/
├── blockchain/                      # Smart contracts & deployment
│   ├── contracts/
│   │   ├── CreditworthinessRegistry.sol
│   │   ├── CredentialSBT.sol
│   │   └── Groth16Verifier.sol
│   ├── scripts/
│   │   └── deploy.ts
│   └── deployments/                 # Deployment records
│
├── backend/                         # Express API server
│   ├── src/
│   │   ├── controllers/
│   │   │   └── authController.ts
│   │   ├── middleware/
│   │   │   └── auth.ts
│   │   ├── routes/
│   │   │   └── auth.ts
│   │   ├── utils/
│   │   │   └── jwt.ts
│   │   └── server.ts
│   └── prisma/
│       ├── schema.prisma
│       └── dev.db                   # SQLite database
│
├── frontend-react/                  # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── BorrowerDashboard.tsx
│   │   │   ├── BankDashboard.tsx
│   │   │   ├── LenderDashboard.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx
│   │   ├── services/
│   │   │   └── blockchainService.ts
│   │   └── App.tsx
│   └── package.json
│
├── .kiro/specs/                     # Project specifications
│   └── blockchain-zkp-creditworthiness/
│       ├── requirements.md
│       ├── design.md
│       └── tasks.md
│
└── Documentation/
    ├── PROOF_DISPLAY_FEATURE.md     # ZK proof visualization guide
    ├── ETHERSCAN_ERROR_FIX.md       # Demo mode implementation
    ├── SYSTEM_FLOW.md               # Complete workflow documentation
    └── ENHANCEMENT_PLAN.md          # Future improvements
```

---

## 🔑 Key Technologies

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **TailwindCSS** - Styling
- **Vite** - Build tool
- **ethers.js** - Blockchain interaction
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **TypeScript** - Type safety
- **Prisma** - ORM
- **SQLite** - Database
- **JWT** - Authentication
- **bcrypt** - Password hashing

### Blockchain
- **Solidity** - Smart contract language
- **Hardhat** - Development environment
- **OpenZeppelin** - Contract standards
- **Groth16** - ZK proof system
- **Circom** - Circuit design language (for future implementation)

---

## 🎯 Use Cases

### For Borrowers
1. Register on the platform
2. Enter private financial information (income, credit score, DTI ratio)
3. Generate zero-knowledge proof locally
4. Submit credential request to blockchain
5. Share credential verification with lenders without revealing data

### For Banks
1. Register as a bank institution
2. Create financial attestations
3. Issue credentials to verified borrowers
4. Manage attestation history

### For Lenders
1. Register as a lender
2. Enter borrower's wallet address
3. Verify creditworthiness without accessing private data
4. View credential status (active, expired, revoked)

### For Admins
1. Manage system issuers
2. Monitor credential statistics
3. View system analytics
4. Manage platform operations

---

## 🔒 Privacy & Security

### What Stays Private
- ✅ Actual income amount
- ✅ Actual credit score
- ✅ Actual debt-to-income ratio
- ✅ All private financial details

### What's Public
- ✅ Minimum threshold requirements
- ✅ Credential verification status (pass/fail)
- ✅ Credential validity period
- ✅ Transaction hashes

### Security Features
- Zero-knowledge proofs prevent data leakage
- Soulbound tokens prevent credential transfer
- JWT authentication for API access
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting on API endpoints

---

## 📊 ZK Proof Visualization

The system includes a comprehensive proof visualization modal showing:

### Cryptographic Components
- **π_a (Point A)**: G1 elliptic curve point
- **π_b (Point B)**: G2 elliptic curve point
- **π_c (Point C)**: G1 elliptic curve point

### Public Signals
- Minimum Income threshold
- Minimum Credit Score threshold
- Maximum Debt-to-Income Ratio

### Technical Details
- Proof System: Groth16
- Curve: BN254
- Generation timestamp
- Verification status

**Users can copy the entire proof as JSON for external verification.**

---

## 🐛 Known Issues & Limitations

### Current Limitations
1. **Mock ZK Proofs**: Currently using simulated proofs (Circom integration pending)
2. **Demo Mode**: Transaction links show "Demo Mode" for mock data
3. **Local Blockchain**: Requires local Hardhat node for testing

### Planned Improvements
- [ ] Full Circom circuit integration
- [ ] Real ZK proof generation with snarkjs
- [ ] Testnet (Sepolia) deployment
- [ ] MetaMask wallet connection
- [ ] Real-time blockchain event listening
- [ ] Advanced analytics dashboard
- [ ] Mobile app development

---

## 📚 Documentation

Detailed documentation available in the project:

- **[PROOF_DISPLAY_FEATURE.md](./PROOF_DISPLAY_FEATURE.md)** - Complete guide to ZK proof visualization
- **[ETHERSCAN_ERROR_FIX.md](./ETHERSCAN_ERROR_FIX.md)** - Demo mode implementation details
- **[SYSTEM_FLOW.md](./SYSTEM_FLOW.md)** - End-to-end workflow documentation
- **[Requirements](/.kiro/specs/blockchain-zkp-creditworthiness/requirements.md)** - Formal requirements specification
- **[Design](/.kiro/specs/blockchain-zkp-creditworthiness/design.md)** - Technical design document
- **[Tasks](/.kiro/specs/blockchain-zkp-creditworthiness/tasks.md)** - Implementation task list

---

## 🧪 Testing

### Run Smart Contract Tests
```bash
cd blockchain
npm test
```

### Run Backend Tests (Coming Soon)
```bash
cd backend
npm test
```

### Manual Testing
1. Start all services (blockchain, backend, frontend)
2. Register as BORROWER
3. Submit credential request
4. View ZK proof details
5. Register as LENDER
6. Verify borrower credentials

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is part of academic research on privacy-preserving blockchain systems.

---

## 👥 Team

**Developer**: Shruti Dwivedi
**GitHub**: [@Shruti2005dwivedi](https://github.com/Shruti2005dwivedi)
**Repository**: [Blockchain-based-privacy-preserving-credit-worthiness-verification-using-ZKs](https://github.com/Shruti2005dwivedi/Blockchain-based-privacy-preserving-credit-worthiness-verification-using-ZKs)

---

## 🙏 Acknowledgments

- OpenZeppelin for smart contract standards
- Hardhat team for development tools
- Zero-Knowledge Proof community for Circom and snarkjs
- React and TypeScript communities

---

## 📞 Support

For issues, questions, or contributions:
- **GitHub Issues**: [Create an issue](https://github.com/Shruti2005dwivedi/Blockchain-based-privacy-preserving-credit-worthiness-verification-using-ZKs/issues)
- **Email**: Contact through GitHub profile

---

## 🎉 Project Status

**Current Version**: 1.0.0
**Status**: ✅ Active Development
**Last Updated**: November 2026

### Recent Updates
- ✅ Added ZK proof visualization modal
- ✅ Fixed Etherscan error handling
- ✅ Implemented role-based dashboards
- ✅ Added authentication system
- ✅ Created comprehensive documentation
- ✅ Deployed smart contracts locally

---

**Built with ❤️ using Zero-Knowledge Proofs and Blockchain Technology**
