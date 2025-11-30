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

log "Starting data seeding process..."

# Array of databases and their seed files
declare -A databases=(
    ["UserServiceDB"]="user-service/seed/seed-data.sql"
    ["CatalogServiceDB"]="catalog-service/seed/seed-data.sql"
    ["OrderServiceDB"]="order-service/seed/seed-data.sql" 
    ["PaymentServiceDB"]="payment-service/seed/seed-data.sql"
    ["NotificationServiceDB"]="notification-service/seed/seed-data.sql"
)

# Function to seed database
seed_database() {
    local db_name=$1
    local seed_file=$2
    
    log "Seeding $db_name with $seed_file..."
    
    if [ -f "../database/$seed_file" ]; then
        /opt/mssql-tools/bin/sqlcmd -S $DB_HOST,$DB_PORT -U $DB_USERNAME -P $DB_PASSWORD -d $db_name -i "../database/$seed_file"
        log "✓ $db_name seeded successfully"
    else
        echo -e "${YELLOW}Warning: Seed file $seed_file not found, skipping...${NC}"
    fi
}

# Seed each database
for db_name in "${!databases[@]}"; do
    seed_database "$db_name" "${databases[$db_name]}"
done

# Verify data was seeded correctly
log "Verifying seeded data..."

# Check users
log "Checking user data..."
user_count=$(/opt/mssql-tools/bin/sqlcmd -S $DB_HOST,$DB_PORT -U $DB_USERNAME -P $DB_PASSWORD -d UserServiceDB -Q "SET NOCOUNT ON; SELECT COUNT(*) FROM Users" -h -1 | xargs)
log "✓ Found $user_count users in database"

# Check products
log "Checking product data..."
product_count=$(/opt/mssql-tools/bin/sqlcmd -S $DB_HOST,$DB_PORT -U $DB_USERNAME -P $DB_PASSWORD -d CatalogServiceDB -Q "SET NOCOUNT ON; SELECT COUNT(*) FROM Products" -h -1 | xargs)
log "✓ Found $product_count products in database"

# Check orders
log "Checking order data..."
order_count=$(/opt/mssql-tools/bin/sqlcmd -S $DB_HOST,$DB_PORT -U $DB_USERNAME -P $DB_PASSWORD -d OrderServiceDB -Q "SET NOCOUNT ON; SELECT COUNT(*) FROM Orders" -h -1 | xargs)
log "✓ Found $order_count orders in database"

log "Data seeding completed successfully!"