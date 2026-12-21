# ArenaDesk

Staff-side resource allocation and shift handover system for multi-sport arenas in Sri Lanka.
IS 3920 final-year individual project, University of Moratuwa.

The build plan and progress are in [docs/BUILD_PLAN.md](docs/BUILD_PLAN.md), design notes are in [docs/decisions.md](docs/decisions.md), and demo scripts are in [docs/demos](docs/demos).

## Run it

Needs Java 21+, Node 22+, Git Bash, and Docker Desktop (only for PostgreSQL and the backend tests).

```bash
cp .env.example .env                    # then set POSTGRES_PASSWORD and JWT_SECRET (32+ characters)
./scripts/reset-demo.sh                 # terminal 1: fresh database with demo data, backend on :8080
cd frontend && npm install && npm run dev   # terminal 2: open http://localhost:5173
```

`./scripts/reset-demo.sh --empty` starts on an empty database instead, so the app opens on the setup wizard.
To restart without wiping data: `docker compose up -d` then `cd backend && ./mvnw spring-boot:run`.

All demo accounts use the password `Demo@1234`: `owner`, `dilani` (front desk), `kasun` (lifeguard) and `poolside-tv` (display).

Tests: `./mvnw verify` in `backend` (needs Docker running), and `npm run test` and `npm run build` in `frontend`.
