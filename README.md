# Careerflow

Careerflow is an early-stage job-search workspace built with Next.js, Supabase, and Vercel.

## Start locally

1. Install Node.js 20.9 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the Supabase project URL and publishable key.
4. Add an OpenAI API key to `OPENAI_API_KEY` in `.env.local`. Set `OPENAI_MODEL` to a model available in your OpenAI project.
5. Run the SQL migrations in order in the Supabase SQL Editor: `202612190001_initial_schema.sql`, then `202612190002_tailored_resume.sql`.
6. In Supabase Auth, set the site URL to your local app URL and allow the `/auth/callback` redirect path.
7. Run `npm run dev` and open `http://localhost:3000`.

## Current build

- Public welcome page and email/password sign-in and account creation.
- Supabase SSR client setup and protected signed-in workspace.
- First signed-in page: paste a job description, choose an extracted CV, and generate a role-fit review, tailored resume draft, and cover letter.
- PDF and DOCX CV text extraction, automatic after upload, with progress/retry feedback.
- Dashboard, application board, application creation, CV library, and settings surfaces.
- PostgreSQL schemas, row-level security policies, and private CV storage bucket.

The AI route runs server-side and saves drafts to the user’s application. Never expose `OPENAI_API_KEY` in browser code. Scanned image PDFs do not have extractable text yet and need OCR or a text-based copy of the CV.
