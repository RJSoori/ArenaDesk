# Design decisions

Short notes on choices that are not obvious from the code. Newest step at the bottom.

## Step 01: Platform foundation and login

### Docker for PostgreSQL only
The project is about the arena's problem, not about infrastructure, so the backend and frontend run directly with `./mvnw spring-boot:run` and `npm run dev`. Docker is kept for one job: running PostgreSQL 16 without installing it on Windows. Real PostgreSQL matters here, because clash prevention (Step 04) relies on exclusion constraints that an in-memory database such as H2 can't do. The backend tests use Testcontainers, which starts a throwaway PostgreSQL in Docker for each test run, so every run begins from a clean database with no manual setup.

### Spring Boot 3.5 rather than 4.x
Spring Initializr only offers Spring Boot 4.x now, but the project stack is fixed at 3.x. So the backend is pinned to 3.5.16, the newest 3.5 release, and the build targets Java 21 (`maven.compiler.release` 21). It still builds and runs on a newer JDK, which is what my development machine has.

### Where the tokens live
The access token is a 15-minute JWT that the React app keeps in memory only (a Zustand store), never in `localStorage`, so a script injected into the page has nothing long-lived to steal. The refresh token sits in an httpOnly cookie that JavaScript cannot read. It is scoped to `/api/auth` with `SameSite=Strict`. When the page reloads, the app calls `/api/auth/refresh` to get a new access token, which is why staff stay signed in after a reload. In development the Vite proxy serves the app and the API from one origin, and Nginx will do the same when the app is deployed (Step 09). That keeps the cookie same-site everywhere and means no CORS configuration was needed.

### Refresh-token rotation and reuse detection
Each refresh swaps the old token for a new one and marks the old one revoked. Only a SHA-256 hash of each token is stored, so a database leak does not hand out working sessions. If a revoked token is ever presented again, I treat it as copied: the request fails and every session for that user is revoked. One side effect is that two browser tabs refreshing at the same moment could look like reuse. The frontend avoids this by running refreshes one at a time through `navigator.locks`. Tabs share the cookie, so a tab that waits sends the already-rotated token.

### Account lockout
After 5 wrong passwords the account locks for 5 minutes, and even the right password is refused during that time. The failed-attempt counter is updated under a row lock, so parallel attempts are all counted. A wrong password and an unknown username return the same message, and an unknown username still runs one BCrypt comparison so the response time doesn't give it away. The locked message is different (HTTP 423). That does tell someone the account exists, but desk staff need to know why they can't get in, and the 5-minute lock limits guessing anyway.

### Username instead of email
Desk and pool staff at a Sri Lankan arena often don't have a work email, and a shared tablet is quicker to use with a short username. Usernames are stored in lower case, and a database check constraint enforces that, so "Dilani" and "dilani" are the same account.

### One arena per installation
The plan keeps `arena_id` on arena-scoped tables but runs one arena per install for now. A unique index on a constant expression (`CREATE UNIQUE INDEX ... ON arena ((true))`) makes the database itself refuse a second arena. This keeps the setup wizard one-time even if two people submit it at the same moment. It's a single statement to drop when multi-arena support is needed.

### JWT with Spring Security's own support
JWTs are signed and checked with Spring Security's OAuth2 resource-server module (Nimbus, HS256 with a shared secret from `.env`), not a separate JWT library. The `role` claim maps to `ROLE_OWNER`, `ROLE_FRONT_DESK` and so on, which is what `@PreAuthorize("hasRole(...)")` checks. The app refuses to start if `JWT_SECRET` is shorter than 32 characters.

### CSRF protection is switched off
Normal API calls carry the token in an `Authorization` header, which a cross-site form cannot set. The only cookie-based endpoints are refresh and logout, and their cookie is `SameSite=Strict` and limited to `/api/auth`. So Spring's CSRF tokens would add work without closing a real hole.

### Role dashboards as real endpoints
Step 01 has no domain data yet, but each dashboard (`/api/dashboards/owner`, `desk`, `pool`, `display`) is a real endpoint with its own `@PreAuthorize` rule, returning placeholder cards. This gives the role-based 403 tests something real to hit, and later steps will replace the placeholders with live summaries. They sit in a new `dashboard` package, because they are not reports (Step 08) and don't belong to any one feature. The OWNER can open every dashboard. The DISPLAY account can open only the display page.

### Deactivated staff and the 15-minute window
Deactivated users cannot log in or refresh, but an access token they already hold stays valid until it expires (at most 15 minutes). When deactivation is built in Step 02, it will also revoke that user's refresh tokens. Checking the database on every request would close the window completely, and I decided that wasn't worth the cost for this project.

### Demo seed as a Flyway repeatable migration
The demo data lives in `db/seed/R__demo_seed.sql`, which Flyway only picks up when the `demo` Spring profile is on. It does nothing if an arena already exists, so it can never overwrite an arena made through the wizard. Passwords are hashed in SQL with pgcrypto's bcrypt, which Spring's `BCryptPasswordEncoder` accepts. `scripts/reset-demo.sh --empty` starts without the demo profile, so the evaluation can begin at the setup wizard.
