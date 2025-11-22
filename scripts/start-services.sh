#!/bin/bash

# Script to start Docker services and display status
# Usage: ./scripts/start-services.sh

set -e

echo "🚀 Starting Docker services..."
echo ""

# Start services in detached mode
docker compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
echo ""

# Track if any service fails
SERVICE_FAILED=0

# Wait for PostgreSQL
echo -n "   🗄️  PostgreSQL... "
POSTGRES_READY=0
for i in {1..30}; do
    if docker exec postgres pg_isready -U directus > /dev/null 2>&1; then
        echo "✅ Ready"
        POSTGRES_READY=1
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ Timeout"
        SERVICE_FAILED=1
    fi
    sleep 1
done

# Wait for Directus
echo -n "   🎨 Directus...    "
DIRECTUS_READY=0
for i in {1..60}; do
    if curl -s -f http://localhost:8055/server/health > /dev/null 2>&1; then
        echo "✅ Ready"
        DIRECTUS_READY=1
        break
    fi
    if [ $i -eq 60 ]; then
        echo "❌ Timeout"
        SERVICE_FAILED=1
    fi
    sleep 1
done

# If any service failed, stop all containers and exit with error
if [ $SERVICE_FAILED -eq 1 ]; then
    echo "❌ One or more services failed to start!"
    echo ""
    echo "🛑 Stopping all Docker containers..."
    docker compose down
    echo ""
    echo "💡 Check the logs with: docker logs <container-name>"
    exit 1
fi

echo ""
echo "✅ Database and CMS are up and running!"
echo ""

# Check if this is a fresh database (no posts collection exists)
echo "🔍 Checking if Directus needs initialization..."
COLLECTIONS_RESPONSE=$(curl -s http://localhost:8055/collections 2>&1)
if ! echo "$COLLECTIONS_RESPONSE" | grep -q '"collection":"posts"'; then
    echo "📦 Fresh database detected - running initial setup..."
    ./scripts/setup-directus.sh
    echo ""
else
    echo "✅ Directus already configured"
    echo ""
fi

# Wait for Astro (starts after Directus is configured to avoid permission errors)
echo -n "   🌐 Astro...       "
ASTRO_READY=0
for i in {1..60}; do
    if curl -s -f http://localhost:4321 > /dev/null 2>&1; then
        echo "✅ Ready"
        ASTRO_READY=1
        break
    fi
    if [ $i -eq 60 ]; then
        echo "❌ Timeout"
        SERVICE_FAILED=1
    fi
    sleep 1
done

echo ""

if [ $SERVICE_FAILED -eq 1 ]; then
    echo "❌ Astro failed to start!"
    echo ""
    echo "💡 Check the logs with: docker logs astro"
    exit 1
fi

echo "✅ All services are ready!"
echo ""
echo "📍 Service URLs:"
echo "   🌐 Astro Site:   http://localhost:4321"
echo "   📚 Astrobook:    http://localhost:4321/playground"
echo "   🎨 Directus CMS: http://localhost:8055"
echo "   🗄️  PostgreSQL:  localhost:5432"
echo ""
echo "🔐 Default Credentials:"
echo "   Email:    admin@example.com"
echo "   Password: admin123"
echo ""
echo "💡 To stop the services: yarn stop"
echo ""
echo "🔥 Hot reloading is enabled for Astro!"
