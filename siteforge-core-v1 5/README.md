# SiteForge Core v1

This is the restart of SiteForge as a real React/Next.js application rather than a static template generator.

## What is included

- Next.js application structure
- Real project files
- File tree
- Monaco code editor
- Live sandboxed preview
- Desktop, tablet and mobile preview widths
- Project-aware chat requests
- Version snapshots before each AI action
- Undo support
- Server-side generation route
- A mock provider that proves the editing loop
- Local persistence

## What the mock provider can do

The included API route can:

- Build a premium barber website
- Add a working booking interaction
- Change simple colours
- Replace quoted headlines
- Update HTML, CSS and JavaScript as real files

It is intentionally limited. The point of Core v1 is to validate the proper editing architecture before connecting a paid hosted coding model.

## Run locally

```bash
npm install
npm run dev
```

Then open:

```text
http://localhost:3000
```

## Deploy

Import the repository into Vercel or Netlify with Next.js support.

## Phase 2

- Connect a strong hosted coding model
- Return structured file patches rather than whole template responses
- Add streaming progress events
- Validate generated code
- Automatically repair build errors
- Add Supabase authentication and project storage
- Add credits and Stripe
- Add real deployment workers and custom domains
