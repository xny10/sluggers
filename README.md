# Affiliate Preview Builder

Custom Facebook preview links untuk Shopee affiliate URL. Crawler dapat OG metadata, user manusia langsung redirect 302 ke link affiliate.

## Stack

- Next.js 14 App Router + Tailwind
- Upstash Redis (data store)
- JWT (jose) httpOnly session cookie
- bcryptjs untuk password
- ua-parser-js untuk device/browser/OS
- @upstash/ratelimit untuk rate limit

## Setup Local

1. `npm install`
2. Copy `.env.example` ke `.env.local`, isi:
   - `APP_URL` (default `http://localhost:3000`)
   - `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` dari Upstash console
   - `JWT_SECRET` minimal 32 karakter
   - `COOKIE_NAME` (default `affi_session`)
3. `npm run dev`
4. Buka http://localhost:3000

## Deploy ke Vercel

1. Push repo ke GitHub
2. Import ke Vercel
3. Set env vars (sama seperti `.env.local`, `APP_URL` pakai domain Vercel)
4. Deploy

## Endpoint

- `POST /api/auth/register` — Daftar akun
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout
- `GET  /api/auth/me` — Info user login
- `GET  /api/posts` — List post user
- `POST /api/posts` — Buat post baru
- `GET  /api/posts/:id` — Detail post (owner)
- `PATCH /api/posts/:id` — Update post (owner)
- `DELETE /api/posts/:id` — Soft delete (owner)
- `POST /api/posts/:id/duplicate` — Duplicate post
- `PATCH /api/posts/:id/status` — Enable/disable
- `GET  /api/analytics/summary` — Summary user
- `GET  /api/analytics/post/:id` — Detail per post
- `GET  /p/:slug` — Public route (OG untuk crawler, 302 redirect untuk user)

## Catatan Keamanan

- Tidak menyimpan IP dan tidak menyimpan IP hash.
- Validasi domain Shopee: `shopee.co.id`, `s.shopee.co.id`, `shope.ee` (HTTPS only).
- Image URL: HTTPS only dengan extension `.jpg/.jpeg/.png/.webp`.
- Title dan description disanitasi sebelum disimpan, dan di-escape saat output OG HTML.
- User hanya bisa edit/delete post miliknya sendiri.

## Facebook Sharing Debugger

Setelah generate link, paste public URL (`https://your-domain/p/<slug>`) ke https://developers.facebook.com/tools/debug/ dan klik **Scrape Again** untuk refresh preview.
