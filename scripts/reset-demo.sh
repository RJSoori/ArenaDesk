#!/usr/bin/env bash
# Wipes the database and starts the whole stack again.
#   ./scripts/reset-demo.sh          demo data: Colombo Sports Arena + one account per role (password Demo@1234)
#   ./scripts/reset-demo.sh --empty  empty database, so the app opens on the first-run setup wizard
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "Missing .env. Copy .env.example to .env and set POSTGRES_PASSWORD and JWT_SECRET first." >&2
  exit 1
fi
set -a; source .env; set +a

export SPRING_PROFILES_ACTIVE=demo
[[ "${1:-}" == "--empty" ]] && export SPRING_PROFILES_ACTIVE=default

docker compose down --volumes
docker compose up --build --detach

url="http://localhost:${APP_PORT:-3000}"
echo "Waiting for $url ..."
for _ in $(seq 1 90); do
  if curl -sf "$url/api/setup/status" >/dev/null; then
    echo "Ready: $url ($SPRING_PROFILES_ACTIVE profile)"
    exit 0
  fi
  sleep 2
done
echo "The app did not start in time. Check: docker compose logs backend" >&2
exit 1
