# Step 01 demo: platform foundation and login

Time: about 6 minutes. Shows the first-run setup wizard, login and logout, role-based dashboards, "Not allowed" for the wrong role, and the account lockout.

## Before the demo

1. Start Docker Desktop (it runs only the PostgreSQL database).
2. Make sure `.env` exists in the repo root (copy `.env.example`, then set `POSTGRES_PASSWORD` and `JWT_SECRET`).
3. Terminal 1 (Git Bash, repo root): run `./scripts/reset-demo.sh --empty`. Wait for the line `Started ArenadeskApplication`.
4. Terminal 2: run `cd frontend && npm run dev`.
5. Open a private browser window, so there are no cookies left over from earlier runs.

Demo accounts (used from part B on). The password for all of them is `Demo@1234`:

| Username | Name | Role |
|---|---|---|
| `owner` | Nuwan Perera | Owner |
| `dilani` | Dilani Fernando | Front desk |
| `kasun` | Kasun Jayasinghe | Lifeguard |
| `poolside-tv` | Poolside TV | Display (poolside TV) |

## A. First run: the setup wizard

1. Go to `http://localhost:5173`. The database is empty, so the app opens on "Set up your arena", Step 1 of 2.
2. Click **Next: owner account** with the form empty. "Arena name is required." appears under the field.
3. Fill in:
   - Arena name: `Colombo Sports Arena`
   - Address: `42 Havelock Road, Colombo 05`
   - Phone: `0112 581 234`
   - Timezone: leave `Asia/Colombo`
4. Click **Next: owner account**.
5. Fill in Your name `Nuwan Perera` and Username `nuwan`. Type `Owner@2026` in Password and `Owner@2025` in Confirm password, then click **Create arena**. "Passwords don't match." appears.
6. Correct Confirm password to `Owner@2026` and click **Create arena**.
7. The login page opens with "Arena created. Sign in with the owner account you just set up." The username is already filled in, and the page shows "Colombo Sports Arena" under "Sign in".
8. Type a wrong password and press Enter. "Invalid username or password." appears and the password field clears.
9. Type `Owner@2026` and press Enter. The **Owner dashboard** opens. Point out:
   - the top bar: arena name, the clock in Colombo time, "Nuwan Perera" with the role "Owner"
   - the sidebar: the owner can open all four screens
   - the placeholder cards, which say which step brings each feature
10. Press F5. You stay signed in, because the httpOnly refresh cookie gives the app a new access token.
11. Go to `http://localhost:5173/setup`. You are sent back to the dashboard. The wizard only works once.
12. Click **Sign out**. The login page opens.

## B. One dashboard per role

1. In terminal 1, press Ctrl+C to stop the backend, then run `./scripts/reset-demo.sh`. This wipes the database and loads the demo data. Wait for `Started ArenadeskApplication`, then reload the browser.
2. Sign in as `dilani`. The **Front desk** dashboard opens, and the sidebar shows only "Front desk".
3. In the address bar, go to `http://localhost:5173/owner`. "Not allowed" appears: "Front desk accounts can't open Owner dashboard." Click **Go to Front desk**.
4. (Optional, to show the backend enforces it too) Open DevTools, go to the Network tab and visit `/owner` again. The app doesn't even call the owner API. Then explain that `/api/dashboards/owner` returns 403 for this role, as covered by `DashboardAccessTest`.
5. Click **Sign out**. Sign in as `kasun`. The **Pool deck** dashboard opens.
6. Click **Sign out**. Sign in as `poolside-tv`. A full-screen poolside display opens, with the arena name, a large clock and no menus.
7. Click **Sign out** (bottom left). Sign in as `owner`. All four screens are in the sidebar. Click **Poolside display** to show that the owner can open it too, then click **Leave display**.

## C. Account lockout

1. Click **Sign out**.
2. Sign in as `kasun` with a wrong password 4 times. Each time the message is "Invalid username or password."
3. Try a fifth wrong password. The message changes to "Too many failed attempts. This account is locked for 5 minutes."
4. Now type the correct password `Demo@1234`. It is still refused while the lock lasts.
5. After 5 minutes the correct password works again. If you don't want to wait, say so and move on: `AuthTest.fiveWrongPasswordsLockTheAccountForFiveMinutes` covers the unlock.

## D. Tests (if asked)

- Backend: `cd backend && ./mvnw verify`. This runs 36 tests against a real PostgreSQL 16 in Docker (Testcontainers): setup, login, lockout, refresh rotation and reuse, logout, and every role against every dashboard.
- Frontend: `cd frontend && npm run test`. This runs 10 tests: route guards, login errors, wizard validation, and token refresh in the API client.
