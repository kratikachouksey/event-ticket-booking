# Gather — Event Ticket Booking

Gather is a full-stack event booking application built for the Incubyte assessment. Users can discover upcoming events, search by event details, reserve tickets, and manage cancellations. Administrators can create and maintain events and update seat inventory.

## Technology

- **Backend:** Ruby 3.4, Rails 8.1 API, Active Record, SQLite
- **Frontend:** React 19, Vite, Tailwind CSS 4
- **Authentication:** BCrypt password hashing and 24-hour JWT bearer tokens
- **Tests:** Rails Minitest integration tests and Playwright browser tests

SQLite is file-backed at `backend/storage/development.sqlite3`; it is persistent and not an in-memory database.

## Project layout

```text
backend/       Rails API, models, migrations, seeds, and Minitest suite
frontend/      React SPA, Tailwind styles, and Playwright browser test
screenshots/   Application screenshots used in this README
```

## Run locally

Install Ruby 3.4.9, Bundler, Node.js 20.19+ and npm. From the project root:

1. Prepare the backend database and demo events:

   ```sh
   cd backend
   bundle install
   bin/rails db:prepare db:seed
   bin/rails server -b 127.0.0.1 -p 3000
   ```

   The seed task creates four example events in development. To create an admin account, provide both environment variables when seeding:

   ```sh
   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='choose-a-strong-password' bin/rails db:seed
   ```

   Registration intentionally creates customer accounts only; it cannot grant administrator access.

2. In a second terminal, start the frontend:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

3. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to Rails at `http://127.0.0.1:3000`.

## Deploy

The React frontend is deployed to Vercel, and the Rails API is deployed separately to Render. The API uses a persistent SQLite disk, so the Render web service and disk may incur charges. Review the current Render pricing before creating the service.

1. Import this GitHub repository into Vercel with `frontend/` as the project root. The root `vercel.json` defines the frontend build and serves its SPA routes.
2. Deploy the Rails service from the repository's `render.yaml` Blueprint. Configure `FRONTEND_ORIGINS` with the Vercel production URL (comma-separate additional preview origins if needed). The Blueprint creates a persistent disk and stores all production SQLite databases there.
3. After Render provides the API URL, set the Vercel environment variable `VITE_API_URL` to that URL (for example, `https://your-api.onrender.com`) and redeploy the frontend.
4. To create an administrator, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the Render service environment. The configured pre-deploy command applies migrations and seeds the admin account.

For local development, leave `VITE_API_URL` unset so Vite continues to proxy API requests to the local Rails server.

## Features

- Customer registration and login with password hashing and bearer-token authentication.
- Upcoming event list with search by name, venue, category, date range, and ticket-price range.
- Ticket booking with whole-number validation, event-start checks, and atomic seat inventory updates.
- Booking history with ownership-protected cancellation before the event starts; cancellations restore seats.
- Admin-only event creation, update, deletion, and seat additions.
- Responsive layouts for event discovery, authentication, bookings, and event administration.

## API overview

| Method | Endpoint | Access |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Public |
| `POST` | `/api/auth/login` | Public |
| `GET` | `/api/auth/me` | Authenticated |
| `GET` | `/api/events` | Authenticated |
| `GET` | `/api/events/search` | Authenticated |
| `POST` | `/api/events` | Admin |
| `PUT` | `/api/events/:id` | Admin |
| `DELETE` | `/api/events/:id` | Admin |
| `POST` | `/api/events/:id/book` | Authenticated |
| `POST` | `/api/events/:id/add-seats` | Admin |
| `GET` | `/api/bookings/me` | Authenticated |
| `POST` | `/api/bookings/:id/cancel` | Booking owner |

Protected requests use `Authorization: Bearer <token>`. Booking totals are persisted using the ticket price at the time of booking.

## Tests and validation

Run the backend tests:

```sh
cd backend
bin/rails test
```

Run frontend lint and production build:

```sh
cd frontend
npm run lint
npm run build
```

Run the browser booking flow (requires Playwright Chromium; install with `npx playwright install chromium`):

```sh
cd frontend
npm run test:e2e
```

The Playwright configuration prepares and seeds the development database and starts Rails and Vite if they are not already running.

Latest validation:

- Rails: **15 tests, 75 assertions, 0 failures, 0 errors**
- Playwright: **1 end-to-end booking and cancellation flow passed**
- Oxlint: **passed**
- Vite production build: **passed**

The backend tests were run red before the corresponding routes and booking behavior were implemented, then green after implementation. The tests cover authentication, role protection, code uniqueness, search filters, ticket-count and inventory constraints, historical events, recorded totals, booking ownership, cancellation and seat restoration.

## Screenshots

### Event discovery

![Gather event discovery page](screenshots/gather-events.png)

### My bookings

![Gather bookings page](screenshots/gather-bookings.png)

## My AI Usage

I used GitHub Copilot for development support. It helped speed up implementation, and I verified the changes with automated tests and browser checks.

Before submission, include the unedited AI chat export or share link in the required `prompts/` folder.
