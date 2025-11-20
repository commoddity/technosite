#!/bin/bash
# PostgreSQL backup script for Docker named volumes
# Works for both development and production
#
# Usage:
#   ./backup-postgres.sh dev    # Backup development database
#   ./backup-postgres.sh prod   # Backup production database
#   ./backup-postgres.sh -p dev # Backup and output only filepath (for remote use)

set -e

PATH_ONLY=false
ENV=""

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    -p|--path-only)
      PATH_ONLY=true
      shift
      ;;
    dev|prod)
      ENV=$1
      shift
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

# Default to dev if no environment specified
ENV=${ENV:-dev}

if [ "$ENV" = "prod" ]; then
    VOLUME_NAME="astro-directus-prod-postgres"
    CONTAINER_NAME="postgres"
    BACKUP_PREFIX="prod"
else
    VOLUME_NAME="astro-directus-dev-postgres"
    CONTAINER_NAME="postgres-dev"
    BACKUP_PREFIX="dev"
fi

BACKUP_DIR="$(dirname "$0")/../backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/postgres_${BACKUP_PREFIX}_${TIMESTAMP}.tar.gz"

# Create backup directory if it doesn't exist
mkdir -p "$BACKUP_DIR"

if [ "$PATH_ONLY" = false ]; then
  echo "🔄 Backing up PostgreSQL volume: $VOLUME_NAME"
  echo "📦 Backup file: $BACKUP_FILE"
fi

# Method 1: Backup using docker run with volume mount
# This creates a container that mounts the volume and tars it
if [ "$PATH_ONLY" = true ]; then
  # Redirect docker output to stderr so only path goes to stdout
  docker run --rm \
    -v "$VOLUME_NAME":/data \
    -v "$BACKUP_DIR":/backup \
    alpine \
    tar czf "/backup/postgres_${BACKUP_PREFIX}_${TIMESTAMP}.tar.gz" -C /data . >&2
  # Output only the file path to stdout
  echo "$BACKUP_FILE"
else
  docker run --rm \
    -v "$VOLUME_NAME":/data \
    -v "$BACKUP_DIR":/backup \
    alpine \
    tar czf "/backup/postgres_${BACKUP_PREFIX}_${TIMESTAMP}.tar.gz" -C /data .

  echo "✅ Backup completed successfully!"
  echo ""
  echo "📊 Backup size:"
  ls -lh "$BACKUP_FILE"
  echo ""
  echo "🔍 To list all backups:"
  echo "   ls -lh $BACKUP_DIR"
  echo ""
  echo "📥 To restore this backup:"
  echo "   ./restore-postgres.sh $ENV $BACKUP_FILE"
fi

