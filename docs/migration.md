# GitHub migration and Vercel connection

## Current state

- Private repository: `ebinoapp/my-chunk-reader` (branch `main`).
- Existing production app: https://my-chunk-reader.vercel.app/
- Existing Vercel project: `my-chunk-reader` in team `ksagara0530-2369`.
- Supabase project: `dqgjlhiollstaymtdxbg`.
- Source saved in GitHub; the existing Vercel project remains deployed separately. The Git link is not yet connected.

## Important: connect to the **existing** Vercel project

1. On GitHub, grant the Vercel GitHub App access to organization `ebinoapp` and only the `my-chunk-reader` repository.
2. Open the existing Vercel **my-chunk-reader** project's Settings → Git page.
3. Connect `ebinoapp/my-chunk-reader` (branch `main`).
4. Check existing production environment variables: `MCR_PASSWORD_HASH`, `MCR_SESSION_SECRET`, `MCR_DATA_TOKEN`, `MCR_AI_READ_TOKEN_SHA256`. Do not copy their values into GitHub.
5. Verify a preview deployment and login, bookshelf, study/review, search/export, and JSON import behavior before treating GitHub deployments as fully migrated.

**Do not create a new Vercel production project or change the existing production domain** as part of this linking step.

## Source recovery notes

Most files were copied from the existing production deployment. `index.html` was retrieved as the complete live production HTML. `api/import.js`, `api/reviews.js`, and `api/ai/reviews.js` were reconstructed based on existing implementation behavior because Vercel's source-file read returned truncated content. They passed JavaScript syntax checks; the import API also passed a mocked success response and method-check test. A real, authenticated end-to-end import from the Git-connected build remains to be verified.

## Local development

The site consists of a root `index.html` and Vercel Node.js functions under `api/`. Secrets are configured in Vercel rather than committed. Use `.env.example` for variable names only.
