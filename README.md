# My Chunk Reader

Private source repository for [My Chunk Reader](https://my-chunk-reader.vercel.app/), a personal English chunk-reading and review application.

The production service currently runs on Vercel with Supabase. Production authentication and service secrets are configured in Vercel environment variables and in Supabase; they must never be committed to Git.

## Architecture

- `index.html`: single-page reader, bookshelf, reviews and chunk search.
- `api/`: Vercel serverless API endpoints.
- `lib/auth.js`: existing password-session authentication.
- `manifest.webmanifest`, `sw.js`, `icon.svg`: PWA assets.

## Security

Do not commit `.env*`, session cookies, password hashes, service-role keys or `MCR_DATA_TOKEN`.

## Deployment

The existing production Vercel project is retained during source migration. Do not create a second production deployment or change its custom domain until Git integration and environment variables are verified.
