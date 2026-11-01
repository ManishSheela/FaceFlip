#!/bin/sh
# Optional extra backup: dumps the production database to ./backups, keeping the newest 14.
# Neon already keeps point-in-time history; this gives you a copy you hold yourself.
# Needs the postgresql-client package. Run daily from cron:
#   0 3 * * *  cd /path/to/newfaces && ./scripts/backup.sh
set -eu
. ./.env
mkdir -p backups
pg_dump "$DATABASE_URL" | gzip > "backups/newfaces-$(date +%F).sql.gz"
ls -1t backups/*.sql.gz | tail -n +15 | xargs -r rm --
