#!/usr/bin/env bash
# Wipes the database and starts the backend on a fresh one. Stop a running backend (Ctrl+C) first.
#   ./scripts/reset-demo.sh          demo data: Colombo Sports Arena + one account per role (password Demo@1234)
#   ./scripts/reset-demo.sh --empty  empty database, so the app opens on the first-run setup wizard
# The frontend runs in its own terminal: cd frontend && npm run dev   (http://localhost:5173)
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "Missing .env. Copy .env.example to .env and set POSTGRES_PASSWORD and JWT_SECRET first." >&2
  exit 1
fi

profile=demo
[[ "${1:-}" == "--empty" ]] && profile=default

docker compose down --volumes
docker compose up --detach --wait

echo "Database reset. Starting the backend ($profile profile) on http://localhost:8080 ..."
cd backend
exec ./mvnw -q spring-boot:run -Dspring-boot.run.profiles="$profile"
