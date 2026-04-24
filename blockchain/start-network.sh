#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting Ayurvedic Herbal Supply Chain Blockchain Network${NC}"

# Check if fabric binaries are available
if ! command -v cryptogen &> /dev/null; then
    echo -e "${RED}Error: Fabric binaries not found. Please install them first.${NC}"
    echo "Run: curl -sSL https://bit.ly/2ysbOFE | bash -s -- 2.4.4 1.5.2"
    exit 1
fi

# Clean up any existing network
echo -e "${YELLOW}Cleaning up existing network...${NC}"
./cleanup.sh

# Generate crypto material
echo -e "${YELLOW}Generating crypto material...${NC}"
cryptogen generate --config=./cryptogen.yaml --output="crypto-config"

if [ $? -ne 0 ]; then
    echo -e "${RED}Error generating crypto material${NC}"
    exit 1
fi

# Generate genesis block
echo -e "${YELLOW}Generating genesis block...${NC}"
configtxgen -profile OrgsOrdererGenesis -channelID system-channel -outputBlock ./channel-artifacts/genesis.block

if [ $? -ne 0 ]; then
    echo -e "${RED}Error generating genesis block${NC}"
    exit 1
fi

# Generate channel configuration
echo -e "${YELLOW}Generating channel configuration...${NC}"
configtxgen -profile AyurChainChannel -outputCreateChannelTx ./channel-artifacts/channel.tx -channelID ayurchain-channel

if [ $? -ne 0 ]; then
    echo -e "${RED}Error generating channel configuration${NC}"
    exit 1
fi

# Generate anchor peer updates
echo -e "${YELLOW}Generating anchor peer updates...${NC}"
configtxgen -profile AyurChainChannel -outputAnchorPeersUpdate ./channel-artifacts/FarmersCoopMSPanchors.tx -channelID ayurchain-channel -asOrg FarmersCoopMSP
configtxgen -profile AyurChainChannel -outputAnchorPeersUpdate ./channel-artifacts/ProcessorsMSPanchors.tx -channelID ayurchain-channel -asOrg ProcessorsMSP
configtxgen -profile AyurChainChannel -outputAnchorPeersUpdate ./channel-artifacts/LabsMSPanchors.tx -channelID ayurchain-channel -asOrg LabsMSP

if [ $? -ne 0 ]; then
    echo -e "${RED}Error generating anchor peer updates${NC}"
    exit 1
fi

# Start the network
echo -e "${YELLOW}Starting Docker containers...${NC}"
docker-compose -f docker-compose.yaml up -d

if [ $? -ne 0 ]; then
    echo -e "${RED}Error starting Docker containers${NC}"
    exit 1
fi

# Wait for containers to start
echo -e "${YELLOW}Waiting for containers to start...${NC}"
sleep 10

# Create channel
echo -e "${YELLOW}Creating channel...${NC}"
docker exec cli peer channel create -o orderer.ayurchain.com:7050 -c ayurchain-channel -f /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/channel.tx --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem

if [ $? -ne 0 ]; then
    echo -e "${RED}Error creating channel${NC}"
    exit 1
fi

# Join peers to channel
echo -e "${YELLOW}Joining peers to channel...${NC}"

# Farmers Cooperative peer
docker exec cli peer channel join -b ayurchain-channel.block

# Processors peer
docker exec -e CORE_PEER_LOCALMSPID=ProcessorsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/users/Admin@processors.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.processors.ayurchain.com:8051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/peers/peer0.processors.ayurchain.com/tls/ca.crt cli peer channel join -b ayurchain-channel.block

# Labs peer
docker exec -e CORE_PEER_LOCALMSPID=LabsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/users/Admin@labs.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.labs.ayurchain.com:9051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/peers/peer0.labs.ayurchain.com/tls/ca.crt cli peer channel join -b ayurchain-channel.block

# Update anchor peers
echo -e "${YELLOW}Updating anchor peers...${NC}"

# Farmers Cooperative anchor
docker exec cli peer channel update -o orderer.ayurchain.com:7050 -c ayurchain-channel -f /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/FarmersCoopMSPanchors.tx --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem

# Processors anchor
docker exec -e CORE_PEER_LOCALMSPID=ProcessorsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/users/Admin@processors.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.processors.ayurchain.com:8051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/peers/peer0.processors.ayurchain.com/tls/ca.crt cli peer channel update -o orderer.ayurchain.com:7050 -c ayurchain-channel -f /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/ProcessorsMSPanchors.tx --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem

# Labs anchor
docker exec -e CORE_PEER_LOCALMSPID=LabsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/users/Admin@labs.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.labs.ayurchain.com:9051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/peers/peer0.labs.ayurchain.com/tls/ca.crt cli peer channel update -o orderer.ayurchain.com:7050 -c ayurchain-channel -f /opt/gopath/src/github.com/hyperledger/fabric/peer/channel-artifacts/LabsMSPanchors.tx --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem

echo -e "${GREEN}Network started successfully!${NC}"
echo -e "${GREEN}Orderer: orderer.ayurchain.com:7050${NC}"
echo -e "${GREEN}Farmers Cooperative Peer: peer0.farmerscoop.ayurchain.com:7051${NC}"
echo -e "${GREEN}Processors Peer: peer0.processors.ayurchain.com:8051${NC}"
echo -e "${GREEN}Labs Peer: peer0.labs.ayurchain.com:9051${NC}"
echo -e "${GREEN}Channel: ayurchain-channel${NC}"

echo -e "${YELLOW}To deploy chaincode, run: ./deploy-chaincode.sh${NC}"






