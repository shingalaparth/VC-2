#!/bin/bash

MONGODB_CMD="mongod --bind_ip_all"

# Check if both username and password are provided and not empty
if [ -n "$MONGO_INITDB_ROOT_USERNAME" ] && [ -n "$MONGO_INITDB_ROOT_PASSWORD" ]; then
  # Add auth flag when credentials are provided
  MONGODB_CMD="$MONGODB_CMD --auth"
fi

# Execute the constructed command
exec $MONGODB_CMD 