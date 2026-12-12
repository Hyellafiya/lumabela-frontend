# Lumabela Frontend

Next.js frontend for the Lumabela Pilot v1.0 backend.

## Configuration

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_API_URL` - FastAPI base URL
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key

## Pilot scope

- Supabase authentication
- One academy per educator
- Academy branding and publication
- Course creation and publication
- Private file and external-link course materials
- Free and paid enrolments
- Direct bank-transfer payment references
- Educator approval or rejection of pending enrolments

## Development

```bash
npm install
npm run dev
npm run typecheck
npm run build
```
