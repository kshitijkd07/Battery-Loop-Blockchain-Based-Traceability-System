# Setup Instructions for Ayurvedic Herbal Supply Chain Traceability System

## Prerequisites

### 1. Install Required Software

#### Docker and Docker Compose
```bash
# Install Docker Desktop
# Download from: https://www.docker.com/products/docker-desktop

# Verify installation
docker --version
docker-compose --version
```

#### Node.js and npm
```bash
# Install Node.js (v16 or later)
# Download from: https://nodejs.org/

# Verify installation
node --version
npm --version
```

#### Go (for chaincode development)
```bash
# Install Go (v1.19 or later)
# Download from: https://golang.org/dl/

# Verify installation
go version
```

#### Hyperledger Fabric Tools
```bash
# Install Fabric binaries
curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.4.4 1.5.2

# Add to PATH
export PATH=$PATH:$(pwd)/fabric-samples/bin

# Verify installation
peer version
```

### 2. Clone and Setup Project

```bash
# Clone the repository
git clone <repository-url>
cd ayurchain

# Install dependencies
npm install
```

### 3. Start Hyperledger Fabric Network

```bash
# Navigate to blockchain directory
cd blockchain

# Start the network
./start-network.sh

# Deploy chaincode
./deploy-chaincode.sh
```

### 4. Start Backend Services

```bash
# Start API server
cd ../api
npm install
npm start
```

### 5. Start Web Portal

```bash
# Start web application
cd ../web-portal
npm install
npm start
```

### 6. Setup Mobile App

```bash
# Setup React Native environment
cd ../mobile-app
npm install

# For iOS
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on device/simulator
npm run ios  # or npm run android
```

## Network Configuration

The system uses a permissioned Hyperledger Fabric network with the following organizations:
- **FarmersCoop**: Farmers' cooperatives and wild collectors
- **Processors**: Processing facilities and manufacturers
- **Labs**: Testing laboratories
- **Regulators**: Regulatory bodies and certification authorities

## Smart Contracts

The system includes the following chaincode:
- **CollectionContract**: Manages collection events with GPS data
- **ProcessingContract**: Handles processing steps and quality gates
- **QualityContract**: Manages laboratory test results
- **ProvenanceContract**: Tracks complete supply chain provenance

## API Endpoints

- `GET /api/collections` - List collection events
- `POST /api/collections` - Create new collection event
- `GET /api/provenance/:productId` - Get product provenance
- `POST /api/quality-tests` - Submit quality test results
- `GET /api/dashboard` - Supply chain dashboard data

## Mobile App Features

- GPS-enabled collection recording
- Offline data capture
- SMS synchronization
- QR code scanning
- Farmer profile management

## Web Portal Features

- Consumer QR code scanning
- Interactive provenance maps
- Supply chain visualization
- Compliance reporting
- Stakeholder dashboards

## Troubleshooting

### Common Issues

1. **Docker not running**: Ensure Docker Desktop is started
2. **Port conflicts**: Check if ports 3000, 8080, 7051-7054 are available
3. **Fabric network issues**: Run `./cleanup.sh` and restart
4. **Mobile app issues**: Clear Metro cache with `npm start -- --reset-cache`

### Logs

- API logs: `api/logs/`
- Blockchain logs: `blockchain/logs/`
- Mobile app logs: Check Metro bundler output

## Support

For technical support, refer to the documentation in the `docs/` directory or contact the development team.






