#!/bin/bash

# Step 1: Inform about the operation
echo "Updating user role inside the container..."

# Step 2: Run psql inside the container with hardcoded database URL
docker exec -i database psql "postgres://user:pass@database:5432/transcedence" <<SQL
UPDATE users SET role = 'admin' WHERE email = 'admin@admin.com';
SQL

echo "SQL command executed successfully"