#!/bin/bash

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

# Database configuration
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-1433}
DB_USERNAME=${DB_USERNAME:-sa}
DB_PASSWORD=${DB_PASSWORD:-YourStrong@Passw0rd}

# Wait for SQL Server to be ready
log "Waiting for SQL Server to be ready..."
until /opt/mssql-tools/bin/sqlcmd -S $DB_HOST,$DB_PORT -U $DB_USERNAME -P $DB_PASSWORD -Q "SELECT 1" > /dev/null 2>&1; do
    echo -e "${YELLOW}Waiting for SQL Server...${NC}"
    sleep 5
done

log "SQL Server is ready. Starting migrations..."

# Array of databases and their migration files
declare -A databases=(
    ["UserServiceDB"]="user-service/migrations"
    ["CatalogServiceDB"]="catalog-service/migrations" 
    ["OrderServiceDB"]="order-service/migrations"
    ["PaymentServiceDB"]="payment-service/migrations"
    ["NotificationServiceDB"]="notification-service/migrations"
    ["ServiceDiscoveryDB"]="service-discovery/migrations"
)

# Function to run migrations for a database
run_migrations() {
    local db_name=$1
    local migration_dir=$2
    
    log "Running migrations for $db_name..."
    
    # Create database if it doesn't exist
    /opt/mssql-tools/bin/sqlcmd -S $DB_HOST,$DB_PORT -U $DB_USERNAME -P $DB_PASSWORD -Q "
        IF NOT EXISTS(SELECT * FROM sys.databases WHERE name = '$db_name')
        BEGIN
            CREATE DATABASE [$db_name]
        END
    "
    
    # Run each migration file in order
    for migration_file in $(ls ../database/$migration_dir/*.sql | sort); do
        log "Executing: $(basename $migration_file)"
        /opt/mssql-tools/bin/sqlcmd -S $DB_HOST,$DB_PORT -U $DB_USERNAME -P $DB_PASSWORD -d $db_name -i $migration_file
    done
    
    log "✓ Migrations completed for $db_name"
}

# Run migrations for each database
for db_name in "${!databases[@]}"; do
    run_migrations "$db_name" "${databases[$db_name]}"
done

# Create stored procedures
log "Creating stored procedures..."
for sp_file in $(find ../database -name "*.sql" -path "*/stored-procedures/*"); do
    db_name=$(echo $sp_file | grep -o 'user-service\|catalog-service\|order-service\|payment-service\|notification-service' | head -1)
    case $db_name in
        "user-service") db="UserServiceDB" ;;
        "catalog-service") db="CatalogServiceDB" ;;
        "order-service") db="OrderServiceDB" ;;
        "payment-service") db="PaymentServiceDB" ;;
        "notification-service") db="NotificationServiceDB" ;;
        *) continue ;;
    esac
    
    log "Creating stored procedure in $db: $(basename $sp_file)"
    /opt/mssql-tools/bin/sqlcmd -S $DB_HOST,$DB_PORT -U $DB_USERNAME -P $DB_PASSWORD -d $db -i $sp_file
done

log "All database migrations completed successfully!"