#!/bin/bash

set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
API_GATEWAY_URL=${API_GATEWAY_URL:-http://localhost:3000}
SERVICES=(
    "service-discovery:3001"
    "api-gateway:3000" 
    "user-service:3002"
    "catalog-service:3003"
    "order-service:3004"
    "payment-service:3005"
    "notification-service:3006"
    "frontend:3007"
)

INFRASTRUCTURE=(
    "sql-server:1433"
    "redis:6379"
    "rabbitmq:5672"
)

log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}"
}

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARN: $1${NC}"
}

# Function to check HTTP service
check_http_service() {
    local service=$1
    local url="http://$service/health"
    
    if curl -f -s --connect-timeout 10 "$url" > /dev/null; then
        log "✓ $service is healthy"
        return 0
    else
        error "✗ $service is unhealthy"
        return 1
    fi
}

# Function to check TCP service
check_tcp_service() {
    local host=$1
    local port=$2
    
    if nc -z -w 5 "$host" "$port" 2>/dev/null; then
        log "✓ $host:$port is reachable"
        return 0
    else
        error "✗ $host:$port is unreachable"
        return 1
    fi
}

# Function to check database connections
check_database() {
    local db_host=$1
    local db_port=$2
    local db_name=$3
    
    if /opt/mssql-tools/bin/sqlcmd -S $db_host,$db_port -U $DB_USERNAME -P $DB_PASSWORD -d $db_name -Q "SELECT 1" > /dev/null 2>&1; then
        log "✓ Database $db_name is connected"
        return 0
    else
        error "✗ Database $db_name connection failed"
        return 1
    fi
}

# Main health check function
main() {
    log "Starting comprehensive health check..."
    
    # Check infrastructure services
    log "Checking infrastructure services..."
    for infra in "${INFRASTRUCTURE[@]}"; do
        IFS=':' read -r host port <<< "$infra"
        check_tcp_service "$host" "$port"
    done
    
    # Check databases
    log "Checking database connections..."
    databases=("UserServiceDB" "CatalogServiceDB" "OrderServiceDB" "PaymentServiceDB" "NotificationServiceDB" "ServiceDiscoveryDB")
    for db in "${databases[@]}"; do
        check_database "localhost" "1433" "$db"
    done
    
    # Check microservices
    log "Checking microservices health..."
    for service in "${SERVICES[@]}"; do
        check_http_service "$service"
    done
    
    # Check API Gateway endpoints
    log "Checking API Gateway endpoints..."
    endpoints=("users" "products" "categories" "orders" "payments")
    for endpoint in "${endpoints[@]}"; do
        if curl -f -s --connect-timeout 10 "$API_GATEWAY_URL/api/$endpoint/health" > /dev/null; then
            log "✓ API Gateway /api/$endpoint/health is healthy"
        else
            error "✗ API Gateway /api/$endpoint/health is unhealthy"
        fi
    done
    
    # Check Redis connectivity
    log "Checking Redis operations..."
    if redis-cli -h localhost -p 6379 ping | grep -q "PONG"; then
        log "✓ Redis is responding correctly"
    else
        error "✗ Redis is not responding correctly"
    fi
    
    # Check RabbitMQ connectivity
    log "Checking RabbitMQ..."
    if curl -f -s --connect-timeout 10 "http://localhost:15672/api/healthchecks/node" -u admin:admin123 > /dev/null; then
        log "✓ RabbitMQ is healthy"
    else
        error "✗ RabbitMQ is unhealthy"
    fi
    
    log "Health check completed!"
}

# Run health check
main