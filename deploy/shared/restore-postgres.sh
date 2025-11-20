#!/bin/bash
# PostgreSQL restore script for Docker named volumes
# Works for both development and production
#
# Usage:
#   ./restore-postgres.sh dev path/to/backup.tar.gz
#   ./restore-postgres.sh prod path/to/backup.tar.gz

set -e

ENV=${1:-dev}
BACKUP_FILE=$2

if [ -z "$BACKUP_FILE" ]; then
    echo "❌ Error: Backup file not specified"
    echo ""
    echo "Usage: $0 [dev|prod] <backup-file>"
    echo ""
    echo "Available backups:"
    ls -lh "$(dirname "$0")/../backups/"
    exit 1
fi

if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Error: Backup file not found: $BACKUP_FILE"
    exit 1
fi

if [ "$ENV" = "prod" ]; then
    VOLUME_NAME="astro-directus-prod-postgres"
    CONTAINER_NAME="postgres"
    COMPOSE_DIR="$(dirname "$0")/../production"
else
    VOLUME_NAME="astro-directus-dev-postgres"
    CONTAINER_NAME="postgres-dev"
    COMPOSE_DIR="$(dirname "$0")/../development"
fi

echo "⚠️  WARNING: This will replace all data in $VOLUME_NAME"
echo "📁 Backup file: $BACKUP_FILE"
echo ""
read -p "Are you sure you want to continue? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "❌ Restore cancelled"
    exit 0
fi

echo ""
echo "🛑 Stopping containers..."
cd "$COMPOSE_DIR"
docker compose stop

echo "🗑️  Removing old volume data..."
docker volume rm "$VOLUME_NAME" 2>/dev/null || true
docker volume create "$VOLUME_NAME"

echo "📥 Restoring backup..."
docker run --rm \
  -v "$VOLUME_NAME":/data \
  -v "$(dirname "$BACKUP_FILE")":/backup \
  alpine \
  tar xzf "/backup/$(basename "$BACKUP_FILE")" -C /data

echo "🚀 Starting containers..."
docker compose up -d

echo "✅ Restore completed successfully!"
echo ""
echo "🔍 Verify with:"
echo "   docker compose logs postgres"

