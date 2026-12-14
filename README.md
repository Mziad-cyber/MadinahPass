# MadinahPass — Smart Tourism Ticketing Portal

## 1. Project Overview

MadinahPass is a blockchain-based tourism ticketing portal designed to manage attraction registrations, scheduled visits, ticket issuance, and entrance verification.

The system uses Ethereum smart contracts to provide transparent ticket records, enforce access permissions, prevent duplicate ticket usage, and manage ticket capacity.

The project is developed as an academic cybersecurity and blockchain application.

## 2. Main Features

### Visitor Portal
- View registered tourism attractions.
- View available time slots.
- View tickets associated with the connected wallet.
- Display ticket QR codes.
- Check ticket status.

### Operator Dashboard
- Register tourism attractions.
- Create scheduled time slots.
- Set ticket capacity.
- Issue tickets to visitor wallet addresses.

### Gate Verification
- Scan ticket QR codes or enter ticket IDs manually.
- Retrieve ticket information from the smart contract.
- Validate tickets during their permitted time window.
- Prevent reuse of tickets that have already been validated.

## 3. Technology Stack

| Component | Technology |
|---|---|
| Smart Contract | Solidity 0.8.28 |
| Development Framework | Hardhat 2.x |
| Frontend | React |
| Frontend Build Tool | Vite |
| Styling | CSS |
| Blockchain | Ethereum Sepolia |
| Wallet Integration | MetaMask |
| Blockchain Interaction | Ethers.js |
| QR Code Generation | qrcode.react |
| QR Code Scanning | html5-qrcode |
| Security Analysis | Slither |
| Contract Verification | Etherscan |

## 4. Smart Contract Architecture

The project uses one primary smart contract:

`contracts/MadinahPass.sol`

The contract manages:
- Administrator permissions.
- Operator and verifier roles.
- Attraction registration and activation.
- Time slot creation and capacity management.
- Ticket issuance and ownership.
- Ticket transfers and cancellation.
- Ticket expiration and entrance validation.

### Access Control

- Admin: manages operator and verifier permissions and registers attractions.
- Operator: creates time slots and issues or cancels tickets.
- Verifier: validates visitor tickets.
- Visitor: views and transfers eligible tickets.

## 5. Security Controls

The smart contract implements:
- Role-based access control.
- Ticket capacity enforcement.
- Unique ticket identifiers.
- Ticket status tracking.
- Prevention of duplicate validation.
- Time-based validation restrictions.
- Ownership checks for ticket transfers.
- Restrictions on unauthorized operations.

QR codes contain ticket identifiers. The blockchain remains the source of truth for ticket status.

No personal visitor information is stored in the smart contract.

## 6. Installation

Requirements:
- Node.js
- npm
- MetaMask browser extension

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd MadinahPass
```

Install root dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd frontend
npm install
```

## 7. Environment Configuration

Create a `.env` file in the project root using `.env.example` as a template.

Required variables:

```env
SEPOLIA_RPC_URL=
PRIVATE_KEY=
ETHERSCAN_API_KEY=
```

Never commit `.env` or expose private keys or seed phrases.

## 8. Running the Project

Compile the smart contract:

```bash
npx hardhat compile
```

Run tests:

```bash
npx hardhat test
```

Run coverage:

```bash
npx hardhat coverage
```

Start the frontend:

```bash
cd frontend
npm run dev
```

Open the local Vite address shown in the terminal.

Connect MetaMask to the Ethereum Sepolia test network.

## 9. Testing and Security Analysis

The project includes:
- 23 smart contract tests.
- 100% reported Solidity line coverage.
- Initial and final Slither reports.
- Gas measurements before and after optimization.
- Sepolia deployment and Etherscan contract verification.

The final Slither report contains timestamp-related findings associated with the contract's time-based ticket functionality. These findings should be reviewed in the accompanying security analysis; they should not be described as a completely clean audit.

## 10. Deployment

Network: Ethereum Sepolia

Verified contract address:

`0xC6847Af09c0A5880F7441c698AD55b7476676579`

Contract verification:

https://sepolia.etherscan.io/address/0xC6847Af09c0A5880F7441c698AD55b7476676579#code

## 11. Project Structure

```text
MadinahPass/
├── contracts/
│   └── MadinahPass.sol
├── test/
│   └── MadinahPass.js
├── scripts/
│   └── deploy.js
├── frontend/
│   └── src/
├── audit/
│   ├── slither-initial.txt
│   └── slither-final.txt
├── gas/
│   ├── gas-before.txt
│   ├── gas-after.txt
│   └── gas-measurement.js
├── .env.example
├── .gitignore
├── hardhat.config.js
├── package.json
└── README.md
```

## 12. Academic Use

This project was developed for academic purposes. Sepolia is an Ethereum test network, and the deployed contract uses test ETH rather than real funds.