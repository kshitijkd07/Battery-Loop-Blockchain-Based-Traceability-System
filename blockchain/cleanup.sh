#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Cleaning up existing network...${NC}"

# Stop and remove containers
docker-compose -f docker-compose.yaml down

# Remove crypto material
if [ -d "crypto-config" ]; then
    echo -e "${YELLOW}Removing crypto-config...${NC}"
    rm -rf crypto-config
fi

# Remove channel artifacts
if [ -d "channel-artifacts" ]; then
    echo -e "${YELLOW}Removing channel-artifacts...${NC}"
    rm -rf channel-artifacts
fi

# Remove chaincode containers
echo -e "${YELLOW}Removing chaincode containers...${NC}"
docker rm $(docker ps -aq --filter "name=dev-peer") 2>/dev/null || true

# Remove chaincode images
echo -e "${YELLOW}Removing chaincode images...${NC}"
docker rmi $(docker images -q --filter "reference=dev-peer") 2>/dev/null || true

# Clean up volumes
echo -e "${YELLOW}Cleaning up volumes...${NC}"
docker volume prune -f

echo -e "${GREEN}Cleanup completed!${NC}"






