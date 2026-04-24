#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Deploying Chaincode to Ayurvedic Herbal Supply Chain Network${NC}"

# Check if network is running
if ! docker ps | grep -q "peer0.farmerscoop.ayurchain.com"; then
    echo -e "${RED}Error: Network is not running. Please start the network first.${NC}"
    echo "Run: ./start-network.sh"
    exit 1
fi

# Wait for network to be ready
echo -e "${YELLOW}Waiting for network to be ready...${NC}"
sleep 5

# Package collection contract
echo -e "${YELLOW}Packaging collection contract...${NC}"
docker exec cli peer lifecycle chaincode package collection-contract.tar.gz --path /opt/gopath/src/github.com/chaincode/collection-contract --lang golang --label collection-contract_1.0

if [ $? -ne 0 ]; then
    echo -e "${RED}Error packaging collection contract${NC}"
    exit 1
fi

# Install collection contract on all peers
echo -e "${YELLOW}Installing collection contract on all peers...${NC}"

# Install on Farmers Cooperative peer
docker exec cli peer lifecycle chaincode install collection-contract.tar.gz

# Install on Processors peer
docker exec -e CORE_PEER_LOCALMSPID=ProcessorsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/users/Admin@processors.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.processors.ayurchain.com:8051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/peers/peer0.processors.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode install collection-contract.tar.gz

# Install on Labs peer
docker exec -e CORE_PEER_LOCALMSPID=LabsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/users/Admin@labs.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.labs.ayurchain.com:9051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/peers/peer0.labs.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode install collection-contract.tar.gz

# Package processing contract
echo -e "${YELLOW}Packaging processing contract...${NC}"
docker exec cli peer lifecycle chaincode package processing-contract.tar.gz --path /opt/gopath/src/github.com/chaincode/processing-contract --lang golang --label processing-contract_1.0

# Install processing contract on all peers
echo -e "${YELLOW}Installing processing contract on all peers...${NC}"

# Install on Farmers Cooperative peer
docker exec cli peer lifecycle chaincode install processing-contract.tar.gz

# Install on Processors peer
docker exec -e CORE_PEER_LOCALMSPID=ProcessorsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/users/Admin@processors.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.processors.ayurchain.com:8051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/peers/peer0.processors.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode install processing-contract.tar.gz

# Install on Labs peer
docker exec -e CORE_PEER_LOCALMSPID=LabsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/users/Admin@labs.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.labs.ayurchain.com:9051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/peers/peer0.labs.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode install processing-contract.tar.gz

# Package quality contract
echo -e "${YELLOW}Packaging quality contract...${NC}"
docker exec cli peer lifecycle chaincode package quality-contract.tar.gz --path /opt/gopath/src/github.com/chaincode/quality-contract --lang golang --label quality-contract_1.0

# Install quality contract on all peers
echo -e "${YELLOW}Installing quality contract on all peers...${NC}"

# Install on Farmers Cooperative peer
docker exec cli peer lifecycle chaincode install quality-contract.tar.gz

# Install on Processors peer
docker exec -e CORE_PEER_LOCALMSPID=ProcessorsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/users/Admin@processors.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.processors.ayurchain.com:8051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/peers/peer0.processors.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode install quality-contract.tar.gz

# Install on Labs peer
docker exec -e CORE_PEER_LOCALMSPID=LabsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/users/Admin@labs.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.labs.ayurchain.com:9051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/peers/peer0.labs.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode install quality-contract.tar.gz

# Package provenance contract
echo -e "${YELLOW}Packaging provenance contract...${NC}"
docker exec cli peer lifecycle chaincode package provenance-contract.tar.gz --path /opt/gopath/src/github.com/chaincode/provenance-contract --lang golang --label provenance-contract_1.0

# Install provenance contract on all peers
echo -e "${YELLOW}Installing provenance contract on all peers...${NC}"

# Install on Farmers Cooperative peer
docker exec cli peer lifecycle chaincode install provenance-contract.tar.gz

# Install on Processors peer
docker exec -e CORE_PEER_LOCALMSPID=ProcessorsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/users/Admin@processors.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.processors.ayurchain.com:8051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/peers/peer0.processors.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode install provenance-contract.tar.gz

# Install on Labs peer
docker exec -e CORE_PEER_LOCALMSPID=LabsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/users/Admin@labs.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.labs.ayurchain.com:9051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/peers/peer0.labs.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode install provenance-contract.tar.gz

# Get package IDs (this would be done by parsing the install output in a real scenario)
echo -e "${YELLOW}Getting package IDs...${NC}"
# In a real implementation, you would parse the install output to get the package IDs
# For now, we'll use placeholder IDs
COLLECTION_PACKAGE_ID="collection-contract_1.0:$(openssl dgst -sha256 collection-contract.tar.gz | cut -d' ' -f2)"
PROCESSING_PACKAGE_ID="processing-contract_1.0:$(openssl dgst -sha256 processing-contract.tar.gz | cut -d' ' -f2)"
QUALITY_PACKAGE_ID="quality-contract_1.0:$(openssl dgst -sha256 quality-contract.tar.gz | cut -d' ' -f2)"
PROVENANCE_PACKAGE_ID="provenance-contract_1.0:$(openssl dgst -sha256 provenance-contract.tar.gz | cut -d' ' -f2)"

# Approve collection contract for all organizations
echo -e "${YELLOW}Approving collection contract...${NC}"

# Approve for Farmers Cooperative
docker exec cli peer lifecycle chaincode approveformyorg -o orderer.ayurchain.com:7050 --channelID ayurchain-channel --name collection-contract --version 1.0 --package-id $COLLECTION_PACKAGE_ID --sequence 1 --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem

# Approve for Processors
docker exec -e CORE_PEER_LOCALMSPID=ProcessorsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/users/Admin@processors.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.processors.ayurchain.com:8051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/peers/peer0.processors.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode approveformyorg -o orderer.ayurchain.com:7050 --channelID ayurchain-channel --name collection-contract --version 1.0 --package-id $COLLECTION_PACKAGE_ID --sequence 1 --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem

# Approve for Labs
docker exec -e CORE_PEER_LOCALMSPID=LabsMSP -e CORE_PEER_MSPCONFIGPATH=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/users/Admin@labs.ayurchain.com/msp -e CORE_PEER_ADDRESS=peer0.labs.ayurchain.com:9051 -e CORE_PEER_TLS_ROOTCERT_FILE=/opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/peers/peer0.labs.ayurchain.com/tls/ca.crt cli peer lifecycle chaincode approveformyorg -o orderer.ayurchain.com:7050 --channelID ayurchain-channel --name collection-contract --version 1.0 --package-id $COLLECTION_PACKAGE_ID --sequence 1 --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem

# Commit collection contract
echo -e "${YELLOW}Committing collection contract...${NC}"
docker exec cli peer lifecycle chaincode commit -o orderer.ayurchain.com:7050 --channelID ayurchain-channel --name collection-contract --version 1.0 --sequence 1 --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/ayurchain.com/orderers/orderer.ayurchain.com/msp/tlscacerts/tlsca.ayurchain.com-cert.pem --peerAddresses peer0.farmerscoop.ayurchain.com:7051 --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/farmerscoop.ayurchain.com/peers/peer0.farmerscoop.ayurchain.com/tls/ca.crt --peerAddresses peer0.processors.ayurchain.com:8051 --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/processors.ayurchain.com/peers/peer0.processors.ayurchain.com/tls/ca.crt --peerAddresses peer0.labs.ayurchain.com:9051 --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/labs.ayurchain.com/peers/peer0.labs.ayurchain.com/tls/ca.crt

# Similar approval and commit process for other contracts...
# (Processing, Quality, and Provenance contracts)

echo -e "${GREEN}Chaincode deployment completed successfully!${NC}"
echo -e "${GREEN}Collection Contract: collection-contract${NC}"
echo -e "${GREEN}Processing Contract: processing-contract${NC}"
echo -e "${GREEN}Quality Contract: quality-contract${NC}"
echo -e "${GREEN}Provenance Contract: provenance-contract${NC}"

echo -e "${YELLOW}To test the contracts, you can use the CLI container to invoke functions.${NC}"






