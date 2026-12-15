# CCU ULEAM API (NestJS)

NestJS is the HTTP backend for the Next.js application. It owns server side access to Supabase and validates Clerk sessions before admin operations.

## Local setup

1. Copy `.env.example` to `.env` and fill `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `CLERK_SECRET_KEY`. Keep Supabase's secret key only in this API environment; Clerk's secret key is also needed by Next.js for its sign-in session.
2. Install dependencies with `pnpm install`.
3. Start the API with `pnpm dev` (default `http://localhost:4000/api`).
4. Set `NEST_API_URL=http://localhost:4000/api` in `next-app/.env.local`, then run the Next app separately.

The API needs the Supabase migrations in `next-app/supabase/migrations` applied to the target project. Health check: `GET /api/health`.

## Routes

- Public: `GET /api/events`, `GET /api/events/slug/:slug`, `GET /api/events/:slug/images/:imageId`, `POST /api/quotations`, `POST /api/reviews`.
- Admin routes require `Authorization: Bearer <Clerk session token>` and an active row in `admin_users`.
- Event write permissions distinguish `admin` and `editor`; publication is limited to `admin`.
- Gallery files live in Supabase Storage bucket `event-gallery`.

The Next.js UI keeps its page rendering and server actions. Its repository adapters now call this API, so those layers do not connect to Supabase directly.
