#!/bin/bash
# Runs a file of supabase/migrations/ on the live database, the newest one if none is named:
#   npm run db:live
#   npm run db:live supabase/migrations/20261229030000_admin_details.sql
set -euo pipefail
cd "$(dirname "$0")/.."
# Without this, the Supabase CLI would send the password unencrypted when an encrypted connection fails.
export PGSSLMODE=${PGSSLMODE:-require}

file=${1:-$(ls supabase/migrations/*.sql | tail -1)}
[ -f "$file" ] || { echo "There is no file $file."; exit 1; }
echo "File: $file"
echo "In the live project on supabase.com, choose Connect, then Session pooler, and copy the connection string."
read -rp "Connection string: " url
case $url in postgres://* | postgresql://*) ;; *) echo "A connection string starts with postgresql://"; exit 1 ;; esac

# The copied text has a placeholder. The real password is not shown, and signs in it such as @ would break the address.
if [[ $url == *"[YOUR-PASSWORD]"* ]]; then
    read -rsp "Database password: " password
    echo
    url=${url/"[YOUR-PASSWORD]"/$(PASSWORD=$password node -p 'encodeURIComponent(process.env.PASSWORD)')}
fi

run() { supabase db query --agent no --remote="$url" "$@"; }

# Other projects can be in the same Supabase account.
found=$(run --read-only -o csv "select count(*) as tables from pg_tables where schemaname = 'public' and tablename in ('admins', 'stories', 'portals', 'home_blocks')") || { echo "Could not connect. Check the connection string and the password."; exit 1; }
[ "$(tail -1 <<<"$found")" = 4 ] || { echo "This is not the database of this site, so nothing was changed."; exit 1; }

# The check above is the confirmation. The question of the Supabase CLI has "No" selected, and then nothing changes.
run --yes --file "$file"
echo "Done: $file"
