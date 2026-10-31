#!/bin/sh
# Dump the production database to ./backups, keeping the newest 14 files.
# Run daily from cron:  0 3 * * *  cd /path/to/faceflip && ./scripts/backup.sh
set -eu
mkdir -p backups
docker compose exec -T db pg_dump -U faceflip faceflip | gzip > "backups/faceflip-$(date +%F).sql.gz"
ls -1t backups/*.sql.gz | tail -n +15 | xargs -r rm --
