# Restore Database

    # If you encrypted: gpg -d ~/backups/frids-backup-YYYY-MM-DD_HH-MM-SS.tgz.gpg > /tmp/frids.tgz
    tar xzf ~/backups/frids-backup-YYYY-MM-DD_HH-MM-SS.tgz -C /tmp

    # Recreate DB (this drops existing frids DB!)
    docker exec -it frids-postgres psql -U postgres -c "DROP DATABASE IF EXISTS frids WITH (FORCE);"
    docker exec -it frids-postgres psql -U postgres -c "CREATE DATABASE frids;"

    # Restore SQL
    docker exec -i frids-postgres psql -U postgres -d frids < /tmp/frids-backup-YYYY-MM-DD_HH-MM-SS.sql

# Dump Database

    ~/frids/scripts/db-reset.sh

# Backup Database

    ~/frids/scripts/backup.sh