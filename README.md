# ArenaDesk

Staff-side resource allocation and shift handover system for multi-sport arenas in Sri Lanka.
IS 3920 final-year individual project, University of Moratuwa.

The build plan and progress are in [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md), design notes are in [docs/decisions.md](docs/decisions.md), and demo scripts are in [docs/demos](docs/demos).

## Run everything with Docker

Needs Docker Desktop and Git Bash.

```bash
cp .env.example .env            # then set POSTGRES_PASSWORD and JWT_SECRET (32+ characters)
./scripts/reset-demo.sh         # demo data, open http://localhost:3000
./scripts/reset-demo.sh --empty # empty database, starts at the setup wizard
```

All demo accounts use the password `Demo@1234`: `owner`, `dilani` (front desk), `kasun` (lifeguard) and `poolside-tv` (display).

## Develop locally

Needs Java 21+, Node 22+ and Docker (for PostgreSQL and the backend tests).

```bash
docker compose up -d postgres
cd backend  && ./mvnw spring-boot:run -Dspring-boot.run.profiles=demo   # API on :8080, reads ../.env
cd frontend && npm install && npm run dev                               # app on :5173, proxies /api
```

Tests: `./mvnw verify` in `backend`, and `npm run test` and `npm run build` in `frontend`.
