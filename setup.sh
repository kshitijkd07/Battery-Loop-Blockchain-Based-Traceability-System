#!/bin/bash

# AyurChain Complete Setup Script
# This script sets up the entire AyurChain system

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

# Check if running as root
if [ "$EUID" -eq 0 ]; then
    error "Please do not run this script as root. Run as a regular user with sudo privileges."
fi

# Check OS
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="macos"
else
    error "Unsupported operating system: $OSTYPE"
fi

log "Starting AyurChain setup on $OS..."

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to install dependencies
install_dependencies() {
    log "Installing system dependencies..."
    
    if [ "$OS" == "linux" ]; then
        # Update package list
        sudo apt update
        
        # Install basic packages
        sudo apt install -y curl wget git build-essential software-properties-common
        
        # Install Docker
        if ! command_exists docker; then
            log "Installing Docker..."
            curl -fsSL https://get.docker.com -o get-docker.sh
            sudo sh get-docker.sh
            sudo usermod -aG docker $USER
            rm get-docker.sh
        fi
        
        # Install Docker Compose
        if ! command_exists docker-compose; then
            log "Installing Docker Compose..."
            sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
            sudo chmod +x /usr/local/bin/docker-compose
        fi
        
        # Install Node.js
        if ! command_exists node; then
            log "Installing Node.js..."
            curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
            sudo apt-get install -y nodejs
        fi
        
        # Install Go
        if ! command_exists go; then
            log "Installing Go..."
            wget https://go.dev/dl/go1.19.5.linux-amd64.tar.gz
            sudo tar -C /usr/local -xzf go1.19.5.linux-amd64.tar.gz
            echo 'export PATH=$PATH:/usr/local/go/bin' >> ~/.bashrc
            rm go1.19.5.linux-amd64.tar.gz
        fi
        
    elif [ "$OS" == "macos" ]; then
        # Check if Homebrew is installed
        if ! command_exists brew; then
            log "Installing Homebrew..."
            /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
        fi
        
        # Install packages
        brew install docker docker-compose node go git curl wget
        
        # Start Docker Desktop
        open -a Docker
    fi
}

# Function to install Hyperledger Fabric
install_fabric() {
    log "Installing Hyperledger Fabric..."
    
    # Download Fabric samples
    if [ ! -d "fabric-samples" ]; then
        curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.4.4 1.5.2
    fi
    
    # Add to PATH
    export PATH=$PATH:$(pwd)/fabric-samples/bin
    echo 'export PATH=$PATH:$(pwd)/fabric-samples/bin' >> ~/.bashrc
    
    # Verify installation
    if command_exists peer; then
        log "Fabric installation verified"
    else
        error "Fabric installation failed"
    fi
}

# Function to setup project
setup_project() {
    log "Setting up AyurChain project..."
    
    # Create necessary directories
    mkdir -p api/logs
    mkdir -p web-portal/qr-codes
    mkdir -p web-portal/uploads
    mkdir -p mobile-app/android/app/src/main/assets
    mkdir -p blockchain/channel-artifacts
    
    # Install API dependencies
    log "Installing API dependencies..."
    cd api
    npm install
    cd ..
    
    # Install web portal dependencies
    log "Installing web portal dependencies..."
    cd web-portal
    npm install
    cd ..
    
    # Install mobile app dependencies
    log "Installing mobile app dependencies..."
    cd mobile-app
    npm install
    cd ..
    
    # Make scripts executable
    chmod +x blockchain/*.sh
    chmod +x *.sh
}

# Function to create environment files
create_env_files() {
    log "Creating environment files..."
    
    # API environment
    cat > api/.env << EOF
NODE_ENV=development
PORT=3000
LOG_LEVEL=info
FABRIC_NETWORK_PATH=../blockchain
WALLET_PATH=./wallet
CHANNEL_NAME=ayurchain-channel
CHAINCODE_NAMES=collection-contract,processing-contract,quality-contract,provenance-contract
EOF

    # Web portal environment
    cat > web-portal/.env << EOF
NODE_ENV=development
PORT=8080
API_URL=http://localhost:3000
QR_CODE_PATH=./qr-codes
UPLOAD_PATH=./uploads
EOF

    # Mobile app environment
    cat > mobile-app/.env << EOF
API_BASE_URL=http://localhost:3000
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
ENABLE_OFFLINE_MODE=true
SYNC_INTERVAL=300000
EOF
}

# Function to create connection profile
create_connection_profile() {
    log "Creating connection profile..."
    
    cat > blockchain/connection-profile.json << EOF
{
  "name": "ayurchain-network",
  "version": "1.0.0",
  "client": {
    "organization": "FarmersCoop",
    "connection": {
      "timeout": {
        "peer": {
          "endorser": "300"
        }
      }
    }
  },
  "organizations": {
    "FarmersCoop": {
      "mspid": "FarmersCoopMSP",
      "peers": [
        "peer0.farmerscoop.ayurchain.com"
      ],
      "certificateAuthorities": [
        "ca.farmerscoop.ayurchain.com"
      ]
    },
    "Processors": {
      "mspid": "ProcessorsMSP",
      "peers": [
        "peer0.processors.ayurchain.com"
      ],
      "certificateAuthorities": [
        "ca.processors.ayurchain.com"
      ]
    },
    "Labs": {
      "mspid": "LabsMSP",
      "peers": [
        "peer0.labs.ayurchain.com"
      ],
      "certificateAuthorities": [
        "ca.labs.ayurchain.com"
      ]
    }
  },
  "orderers": {
    "orderer.ayurchain.com": {
      "url": "grpcs://localhost:7050",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\\n...\\n-----END CERTIFICATE-----"
      }
    }
  },
  "peers": {
    "peer0.farmerscoop.ayurchain.com": {
      "url": "grpcs://localhost:7051",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\\n...\\n-----END CERTIFICATE-----"
      }
    },
    "peer0.processors.ayurchain.com": {
      "url": "grpcs://localhost:8051",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\\n...\\n-----END CERTIFICATE-----"
      }
    },
    "peer0.labs.ayurchain.com": {
      "url": "grpcs://localhost:9051",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\\n...\\n-----END CERTIFICATE-----"
      }
    }
  },
  "certificateAuthorities": {
    "ca.farmerscoop.ayurchain.com": {
      "url": "https://localhost:7054",
      "caName": "ca-farmerscoop",
      "tlsCACerts": {
        "pem": "-----BEGIN CERTIFICATE-----\\n...\\n-----END CERTIFICATE-----"
      }
    }
  }
}
EOF
}

# Function to create helper scripts
create_helper_scripts() {
    log "Creating helper scripts..."
    
    # Start all script
    cat > start-all.sh << 'EOF'
#!/bin/bash
echo "Starting AyurChain system..."

# Start blockchain network
cd blockchain
./start-network.sh
sleep 30
./deploy-chaincode.sh
cd ..

# Start API server
cd api
npm start &
API_PID=$!
cd ..

# Start web portal
cd web-portal
npm start &
WEB_PID=$!
cd ..

echo "AyurChain system started!"
echo "API Server: http://localhost:3000"
echo "Web Portal: http://localhost:8080"
echo "Press Ctrl+C to stop all services"

# Wait for user to stop
trap "kill $API_PID $WEB_PID; exit" INT
wait
EOF

    # Stop all script
    cat > stop-all.sh << 'EOF'
#!/bin/bash
echo "Stopping AyurChain system..."

# Stop blockchain network
cd blockchain
./cleanup.sh
cd ..

# Stop API and web servers
pkill -f "npm start"
pkill -f "node server.js"

echo "AyurChain system stopped!"
EOF

    # Status script
    cat > status.sh << 'EOF'
#!/bin/bash
echo "AyurChain System Status"
echo "======================"

# Check Docker containers
echo "Blockchain Network:"
docker ps | grep ayurchain || echo "  Not running"

# Check API server
echo "API Server:"
curl -s http://localhost:3000/health > /dev/null && echo "  Running" || echo "  Not running"

# Check web portal
echo "Web Portal:"
curl -s http://localhost:8080/health > /dev/null && echo "  Running" || echo "  Not running"

echo ""
echo "For detailed logs, check:"
echo "  API logs: tail -f api/logs/combined.log"
echo "  Blockchain logs: docker logs peer0.farmerscoop.ayurchain.com"
EOF

    chmod +x start-all.sh stop-all.sh status.sh
}

# Function to run initial tests
run_tests() {
    log "Running initial tests..."
    
    # Test Docker
    if docker --version > /dev/null 2>&1; then
        log "Docker test passed"
    else
        error "Docker test failed"
    fi
    
    # Test Node.js
    if node --version > /dev/null 2>&1; then
        log "Node.js test passed"
    else
        error "Node.js test failed"
    fi
    
    # Test Go
    if go version > /dev/null 2>&1; then
        log "Go test passed"
    else
        error "Go test failed"
    fi
}

# Main setup function
main() {
    log "AyurChain Setup Script"
    log "====================="
    
    # Check prerequisites
    if ! command_exists curl; then
        error "curl is required but not installed"
    fi
    
    if ! command_exists git; then
        error "git is required but not installed"
    fi
    
    # Install dependencies
    install_dependencies
    
    # Install Fabric
    install_fabric
    
    # Setup project
    setup_project
    
    # Create environment files
    create_env_files
    
    # Create connection profile
    create_connection_profile
    
    # Create helper scripts
    create_helper_scripts
    
    # Run tests
    run_tests
    
    log "Setup completed successfully!"
    log ""
    log "Next steps:"
    log "1. Start the system: ./start-all.sh"
    log "2. Check status: ./status.sh"
    log "3. Access web portal: http://localhost:8080"
    log "4. API documentation: http://localhost:3000/health"
    log ""
    log "For mobile app development:"
    log "1. cd mobile-app"
    log "2. npm start"
    log "3. npm run ios (or android)"
    log ""
    log "For production deployment, see DEPLOYMENT.md"
}

# Run main function
main "$@"






