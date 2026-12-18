# NOSTUNEA — MVP starter

A bilingual-ready music community MVP starter built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## What is included
- Responsive landing/feed experience
- Supabase browser client setup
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
2. In the SQL Editor, run `supabase/schema.sql`.
3. Copy the Project URL and anon/public key into `.env.local`.
4. In Supabase Authentication settings, enable Email provider.
5. Set the local site URL to `http://localhost:3000` and add your production URL after deployment.

## Important scope note
This is a starter foundation, not a finished production service. Before public launch, add email verification UX, password reset, moderation/reporting, rate limiting, image storage rules, privacy/legal pages, backups, analytics, and security review. The feed currently uses sample content until connected to real post queries.
