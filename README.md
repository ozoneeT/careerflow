# Careerflow

Careerflow is an early-stage job-search workspace built with Next.js, Supabase, and Vercel.

## Start locally

1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the Supabase project URL and publishable key.
4. Run the SQL in `supabase/migrations/202612190001_initial_schema.sql` in the Supabase SQL Editor.
5. In Supabase Auth, set the site URL to your local app URL and allow the `/auth/callback` redirect path.
6. Run `npm run dev` and open `http://localhost:3000`.

## Current build

- Public welcome page and email/password sign-in and account creation.
- Supabase SSR client setup and protected signed-in workspace.
- Dashboard, application board, application creation, CV upload, and settings surfaces.
- Initial PostgreSQL schema, row-level security policies, and private CV storage bucket.

CV upload is stored securely. Document text extraction, CV analysis, cover-letter generation, application editing/status updates, and OpenAI tool calling are the next implementation steps. Add `OPENAI_API_KEY` to `.env.local` when AI routes are implemented; never expose it in browser code.
