#!/bin/bash
set -euo pipefail

service postgresql start

until pg_isready -h localhost -p 5432 -U "$POSTGRES_USER"; do
  echo "Waiting for PostgreSQL to start..."
  sleep 2
done

cd /srv/backend
npx prisma migrate deploy
npx prisma generate

node dist/main &
BACKEND_PID=$!

echo "Backend started on port $PORT (PID: $BACKEND_PID)"

cd /srv/frontend/standalone
NODE_ENV=production PORT=${FRONTEND_PORT:-12000} node server.js &
FRONTEND_PID=$!

echo "Frontend started on port ${FRONTEND_PORT:-12000} (PID: $FRONTEND_PID)"

wait -n $BACKEND_PID $FRONTEND_PID
