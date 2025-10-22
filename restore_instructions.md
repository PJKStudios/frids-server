Restore (cheat sheet)
# code + config
tar xzf ~/frids-backups/frids-bootstrap-<DATE>.tgz -C /

# db
gunzip -c ~/frids-backups/frids-db-<DATE>.sql.gz | \
  docker exec -i frids-postgres psql -U postgres -d frids

# restart services
cd /home/frids/frids && pnpm install
pm2 startOrReload /home/frids/ecosystem.config.cjs