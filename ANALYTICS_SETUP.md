# GitHub Pages analytics setup

The public Next.js export calls Supabase Edge Functions. No service-role key or admin allowlist is included in the static site.

1. Deploy the `analytics-event` and `analytics-report` Edge Functions from `supabase/functions`. `analytics-event` is public at the transport layer and validates consent, origin, payload, rate, event context, and any supplied user JWT. `analytics-report` verifies the signed-in user and checks `ADMIN_USER_ID` before reading the report.
2. Configure Edge Function secrets in Supabase: `ADMIN_USER_ID` (the single allowed Auth user UUID) and `SITE_ORIGINS` (comma-separated exact origins, with no paths). Include the production GitHub Pages origin and local origins such as `http://localhost:3000,http://localhost:3001`. Supabase supplies `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEYS`, and `SUPABASE_SECRET_KEYS` to deployed functions. The Edge Functions accept the default key from those server variables and fall back to legacy aliases only when needed.
3. Keep the existing analytics migrations applied. The event table remains RLS-protected, and only the service role writes events or reads the private report RPC.
4. Configure Supabase Auth URL settings for the GitHub Pages site. Use password sign-in with public sign-ups disabled; create the owner account in Supabase Auth and set its UUID as the Edge Function secret `ADMIN_USER_ID`.
5. Add GitHub repository Actions variables `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY`, and `NEXT_PUBLIC_CONTACT_EMAIL`. These are build-time public values. Never add the service-role key or `ADMIN_USER_ID` to GitHub variables/secrets or any `NEXT_PUBLIC_*` variable.
6. In repository Settings → Pages, select GitHub Actions. The `GitHub Pages` workflow deploys on pushes to `main`; you can also run it manually with `workflow_dispatch`.

`next.config.ts` derives a project-site base path from `GITHUB_REPOSITORY`. For an `owner.github.io` repository it keeps root paths; for another repository it uses `/<repository>`. Local builds use root paths. Static routes are exported for `/admin/login` and `/admin/analytics`, including clean URL files for refreshes.

