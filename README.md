# Poetry share

Simple poetry sharing app: **Next.js**, **Tailwind CSS**, **InstantDB** (magic-code auth + realtime data). Deploys cleanly to **Vercel**.

## Features

- Sign up / sign in with **magic code** (email + verification code)
- Logged-in users **post a poem** (title + body)
- **Home page** lists all poems from all users, **newest first**

## Local setup

```bash
cd poetry-share
npm install
```

Create `.env.local` (already gitignored):

```env
NEXT_PUBLIC_INSTANT_APP_ID=62f36c59-2c9f-4f40-820a-a6376a125c28
```

Push schema and permissions to your Instant app (requires [Instant CLI](https://www.instantdb.com/docs/cli) login):

```bash
npx instant-cli@latest login
npx instant-cli@latest push schema
npx instant-cli@latest push perms
```

If `push perms` fails on the poem `create` rule, relax `instant.perms.ts` to `create: "auth.id != null"` until you confirm the correct `data.ref(...)` for your link shape.

Run dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this repo to GitHub (or connect your Vercel account to the folder).
2. In [Vercel](https://vercel.com): **New Project** → import the repo.
3. **Framework Preset**: Next.js (auto-detected).
4. **Environment variables**: add  
   `NEXT_PUBLIC_INSTANT_APP_ID` = `62f36c59-2c9f-4f40-820a-a6376a125c28`
5. Deploy. Build command is `next build`; no extra `vercel.json` required.

Ensure magic-code email is enabled for your Instant app in the [Instant dashboard](https://instantdb.com/dash) so `sendMagicCode` works in production.

## Project layout

| File | Purpose |
|------|--------|
| `lib/db.ts` | InstantDB client (`init` + schema) |
| `instant.schema.ts` | `poems`, `profiles`, links to `$users` |
| `instant.perms.ts` | Public poem read; create/update/delete as author |
| `app/page.tsx` | Magic login, feed, post form |

## License

Private / your use.
