#!/bin/bash

echo "Starting Food Ordering SOA System..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "Docker is not running. Please start Docker first."
    exit 1
fi

# Create logs directory
mkdir -p logs

# Start databases
echo "Starting databases..."
docker-compose -f docker/docker-compose.yml up -d sql-server redis

# Wait for databases to be ready
echo "Waiting for databases to be ready..."
sleep 30

# Install dependencies
echo "Installing dependencies..."
npm install

# Run database migrations
echo "Running database migrations..."
node scripts/migrate-databases.js

# Start services
echo "Starting all services..."
npm run dev

echo "System started successfully!"
echo "API Gateway: http://localhost:8080"
echo "Service Discovery: http://localhost:8761"
echo "User Service: http://localhost:3001"