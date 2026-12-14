# One DB, one admin, three websites

api/    Express + MongoDB (public API, admin API, auth)   -> port 5000
admin/  Next.js admin panel with site switcher            -> port 3100
web/    Next.js public site template (deploy 3 times)     -> ports 3000/3001/3002

## 1. API
cd api && npm install && cp .env.example .env    # edit MONGO_URI, JWT_SECRET, Cloudinary keys
npm run seed     # creates Site A/B/C + admin@client.com / Admin@12345
npm run dev

## 2. Admin
cd admin && npm install && cp .env.example .env.local && npm run dev
Open http://localhost:3100

## 3. Public sites (same code, different env)
cd web && npm install
Site A:  API_URL=http://localhost:5000 SITE_SLUG=site-a SITE_URL=http://localhost:3000 npx next dev -p 3000
Site B:  API_URL=http://localhost:5000 SITE_SLUG=site-b SITE_URL=http://localhost:3001 npx next dev -p 3001
Site C:  API_URL=http://localhost:5000 SITE_SLUG=site-c SITE_URL=http://localhost:3002 npx next dev -p 3002

## Deploy
- API: Render/Railway. Set env vars and ALLOWED_ORIGINS=https://admin.client.com
- Admin: Vercel, NEXT_PUBLIC_API_URL=https://api.client.com
- web: create 3 Vercel projects from the SAME folder, each with its own
  SITE_SLUG, SITE_URL, API_URL and custom domain.
