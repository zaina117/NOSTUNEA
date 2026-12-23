# NOSTUNEA — MVP starter

A bilingual-ready music community MVP starter built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## What is included
- Responsive sign-in and registration page
- Server-side Supabase authentication
- Email/password sign-up and sign-in page
- Protected account page (server-side session check)
- SQL schema for profiles, posts, follows, likes, comments, collections, and collection items
- Row Level Security policies
- Environment variable template

## Requirements
- Node.js 20+
- A Supabase project

## Run locally
```bash
npm install
cp .env.example .env.local
# Fill in the Supabase URL and anon key
npm run dev
```
Open http://localhost:3000.

## Connect Supabase
1. Create a project in Supabase.
2. In the SQL Editor, run `schema.sql`.
3. Copy the Project URL and anon/public key into `.env.local`.
4. In Supabase Authentication settings, enable Email provider.
5. Set the Supabase Site URL to the production site. Allow the local origin and the intended Netlify Deploy Preview origins under Authentication → URL Configuration so confirmation emails return users to the same browser and site that started registration.
6. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in the Production and Deploy Preview contexts with Netlify Functions scope. The server reads these at request time.

## Important scope note
This is a starter foundation, not a finished production service. Before public launch, add password reset, moderation/reporting, rate limiting, image storage rules, privacy/legal pages, backups, analytics, and security review. The schema includes feed and collection data models for planned features.
