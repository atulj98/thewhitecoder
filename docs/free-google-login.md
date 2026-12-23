# Google login on the Free plan

The public frontend stays on GitHub Pages. Supabase Free supplies Google
authentication, session refresh, and private PostgreSQL learning state. With
`VITE_ACCOUNT_PROVIDER=supabase`, the frontend does not call the FastAPI account
API and does not need a running Render service.

## Cost and project setup

Select the **Free organization plan** and create a project named
`thewhitecoder`, preferably in Asia-Pacific. Set the database password directly
in Supabase and save it in your own password manager. Keep Data API enabled;
leave automatic grants to new tables disabled and enable automatic RLS.

Supabase currently lists 50,000 monthly active users, a 500 MB database, and
5 GB of egress on Free. Projects can pause after one week of inactivity. These
are usage allowances, not a guarantee based only on a visitor count. Use the
Free plan and monitor its Usage page; this integration needs no paid project,
custom Supabase domain, storage bucket, or Edge Function.

References: <https://supabase.com/pricing> and
<https://supabase.com/docs/guides/auth/social-login/auth-google>.

## Database initialization

In the project's SQL Editor, run these files in order:

1. `supabase/migrations/202612230001_free_accounts.sql`
2. `supabase/seed.sql`

The migration creates the private learning-state table, a public question-key
catalog available to authenticated users, explicit grants and RLS policies,
and four functions for progress reads, question updates, topic completion,
and note reads. Functions derive the owner from `auth.uid()`; the browser
never supplies a user ID to a database operation. All functions run with the
caller's permissions. Anonymous users have no table or function access.

The seed transaction includes the 950 reviewed practice question keys across
all six sheets in `content/published/`: 500 DSA questions and 90 each for OOPS,
DBMS, OS, CN, and System Design. To publish catalog changes later, run
`node scripts/supabase-catalog.mjs`, review the updated SQL, apply that seed
transaction, and deploy the matching frontend. Removed questions are retired
without deleting private historical records. Catalog mismatches disable
editing until the database and frontend agree.

## Enable Google

In Supabase Authentication's Google provider settings:

1. Enable Google and configure the existing Google **Web application** client
   ID. If the settings require a client secret, enter it directly in Supabase;
   it never belongs in the frontend or a `VITE_` variable.
2. Keep **Skip nonce check disabled**. Keep email verification checks enabled.
3. Use only the basic identity scopes: OpenID, email, and profile.

In Google Cloud's OAuth client configuration, authorize the JavaScript origins
`https://thewhitecoder.com`, `https://www.thewhitecoder.com`, and
`http://localhost:5173` (plus a different local port only when actually used).
The client ID must match the frontend variable below. Existing users must be
able to access the Google consent application; a Testing-only application
permits only its configured test users. Publish the consent application when
ready for public access.

This implementation uses the existing Google-rendered sign-in button and an
ID-token exchange, rather than redirecting the hash-based learning workspace.
A fresh random nonce is hashed for Google's request; the matching raw nonce is
sent to Supabase for verification. Supabase verifies the Google token and
issues the application session. The SDK manages token refresh and sign-out.

## Local frontend

From the repository root:

```bash
npm --prefix frontend ci
cp frontend/.env.example frontend/.env.local
```

Replace the example values in `frontend/.env.local`:

```dotenv
VITE_STATIC_SITE=1
VITE_ACCOUNT_PROVIDER=supabase
VITE_GOOGLE_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_public_key
VITE_API_BASE_URL=
```

The project URL and publishable key are available in Supabase's project
connection/API settings. An older public `anon` key can instead be placed in
`VITE_SUPABASE_ANON_KEY`. Never use a secret key, service-role key, database
password, refresh token, or Google client secret in browser configuration.
The Vite configuration rejects privileged Supabase keys before bundling.

Then run:

```bash
npm --prefix frontend run dev
```

Open the URL Vite prints, normally `http://localhost:5173/#/sheets/dsa`.
The static catalog, articles, and visual labs work independently of sign-in.
Python, Docker, and a local PostgreSQL server are unnecessary for this mode.

## GitHub Pages deployment

Before merging the release, set repository **Actions variables**:

| Variable | Value |
| --- | --- |
| `VITE_ACCOUNT_PROVIDER` | `supabase` |
| `VITE_GOOGLE_CLIENT_ID` | The same public Google Web client ID |
| `VITE_SUPABASE_URL` | The project's HTTPS API URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Its public publishable key |

The Pages workflow defaults to the Supabase provider. A Supabase production
build fails if its required public configuration is missing, preventing an
unconfigured account release. The old API base variable is ignored by the
Supabase account provider. The optional legacy public anon-key variable is
supported for older projects.

For the original FastAPI development workflow, explicitly set
`VITE_ACCOUNT_PROVIDER=api` and the appropriate `VITE_API_BASE_URL`. For a
public-only preview with no accounts, use `VITE_ACCOUNT_PROVIDER=disabled`.

## Verification and existing data

Run the frontend test suite, lint, format check, and a configured static build.
The database tests use an isolated PostgreSQL-compatible engine and exercise
the actual migration, RLS policies, and functions, including attempted
cross-user reads/writes and anonymous access. They require no paid service.

Verify real Google login and a refresh on localhost and the custom domain,
save a completion and note, and check a second account cannot see them.
Signing out or switching accounts removes private query caches. A request in
flight keeps the original account's bearer token, so it cannot mutate the next
account's state. Token refresh for the same account preserves its workspace.

Existing Render account records and private notes are **not automatically
migrated**. Supabase uses its own account IDs. Import any retained database
backup separately, matching verified Google provider identities rather than
display names. Do not delete an old database or backup as part of this setup.
There is no legacy-data import or destructive infrastructure action in this
change.
