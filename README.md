# Portfolio

Next.js App Router, React, TypeScript, and Tailwind CSS. The portfolio and private admin shell export as static files for GitHub Pages; Supabase Edge Functions handle anonymous analytics events and the allowlisted admin report.

## Local development

```sh
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set the public Supabase URL and publishable key. To test analytics locally, run the Supabase Edge Functions and set `SITE_ORIGINS` in `supabase/functions/.env`; follow [ANALYTICS_SETUP.md](ANALYTICS_SETUP.md) for production configuration.

## GitHub Pages

Set the public build variables in GitHub repository Actions variables. The Pages workflow is manual (`workflow_dispatch`) and builds the static `out/` directory. It does not run on push. See [ANALYTICS_SETUP.md](ANALYTICS_SETUP.md).

## Validation

```sh
npm run test:analytics
npm run build
```
