#!/bin/bash

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-development}
DOCKER_COMPOSE_FILE="docker-compose.yml"

if [ "$ENVIRONMENT" = "production" ]; then
    DOCKER_COMPOSE_FILE="docker-compose.prod.yml"
    echo -e "${YELLOW}Deploying to production environment...${NC}"
else
    echo -e "${YELLOW}Deploying to development environment...${NC}"
fi

# Function to log messages
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}"
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    error "Docker is not running. Please start Docker and try again."
    exit 1
fi

# Load environment variables
if [ -f .env ]; then
    log "Loading environment variables from .env file"
    export $(cat .env | grep -v '^#' | xargs)
else
    log "No .env file found, using default environment variables"
fi

# Create necessary directories
log "Creating necessary directories..."
mkdir -p logs
mkdir -p data/sqlserver
mkdir -p data/redis
mkdir -p data/rabbitmq

# Build and start services
log "Building and starting services..."
docker-compose -f docker/$DOCKER_COMPOSE_FILE down
docker-compose -f docker/$DOCKER_COMPOSE_FILE build --no-cache
docker-compose -f docker/$DOCKER_COMPOSE_FILE up -d

# Wait for services to be healthy
log "Waiting for services to be healthy..."
sleep 30

# Check service health
log "Checking service health..."
services=("sql-server" "redis" "rabbitmq" "service-discovery" "api-gateway")
for service in "${services[@]}"; do
    if [ "$ENVIRONMENT" = "production" ]; then
        service="${service}-prod"
    fi
    
    container_id=$(docker ps -q -f "name=$service")
    if [ -z "$container_id" ]; then
        error "Service $service is not running"
        continue
    fi
    
    health_status=$(docker inspect --format='{{.State.Health.Status}}' $container_id)
    if [ "$health_status" = "healthy" ]; then
        log "✓ $service is healthy"
    else
        error "✗ $service is not healthy (status: $health_status)"
    fi
done

# Run database migrations
log "Running database migrations..."
./scripts/migrate-databases.sh

# Seed initial data
log "Seeding initial data..."
./scripts/seed-all-data.sh

# Final health check
log "Performing final health check..."
./scripts/health-check.sh

log "Deployment completed successfully!"
log "Access the application at: http://localhost"
log "API Gateway: http://localhost:3000"
log "Frontend: http://localhost:3007"

if [ "$ENVIRONMENT" = "production" ]; then
    log "Monitoring:"
    log "  - Prometheus: http://localhost:9090"
    log "  - Grafana: http://localhost:3008"
    log "  - RabbitMQ Management: http://localhost:15672"
fi