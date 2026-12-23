# The White Coder - Study Sheets

A public, step-by-step learning hub for **DSA, Computer Networks, Operating Systems, DBMS, OOPS, and System Design** under The White Coder brand. The six published sheets contain **950 questions**: 500 coding questions in the 24-step DSA roadmap and 90 original explanation, application, and design prompts in each of the other five subjects. Every new CS topic includes a study focus and primary reading references. The existing Step 1 articles and visual labs remain available.

See [the curriculum research and coverage report](docs/curriculum-expansion-research.md)
for the subject outlines, source selection, access checks, and saved-progress
compatibility details. Coding tasks link to their platforms; the other subjects
use original prompts with supporting documentation.

## Stack

For Google login and private progress without a paid application server, use
[the Supabase Free setup](docs/free-google-login.md). The frontend runs on
GitHub Pages with managed authentication and PostgreSQL access controlled by
row-level policies. The FastAPI workflow below remains available for local
backend development.

The new Learning Workspace adds topic navigation, sheet-wide search, progress
filters, Continue learning, and private notes beside the selected question.
Follow [the local review guide](docs/learning-workspace.md) before deploying it.

- Frontend: React, TypeScript, Vite, React Router, TanStack Query, Tailwind CSS
- Backend: FastAPI, Pydantic, SQLAlchemy, Alembic, psycopg, google-auth
- Hosted accounts: Supabase Auth + private PostgreSQL learning state
- Optional API database: PostgreSQL 17

## Prerequisites

- Node.js 24 recommended (the frontend test tooling requires Node.js 22.12+)
- Python 3.11+
- Docker Desktop with Compose, **or** a local PostgreSQL 17 server configured with the database and user in `docker-compose.yml`

Check `python3 --version` before creating the backend virtual environment. On a Mac where `python3` is older than 3.11, install a newer Python first (for example, `brew install python@3.12`) and create the environment with `python3.12 -m venv .venv` instead. A virtual environment keeps the version of Python that created it.

## Run the optional FastAPI backend locally

From the repository root:

```bash
docker compose up -d db
cp .env.example backend/.env
cd backend
python3 -m venv .venv
source .venv/bin/activate
python --version  # Must be 3.11 or newer
python -m pip install --upgrade pip setuptools wheel
python -m pip install -e '.[dev]'
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

For Google login, complete [the Google and progress setup](docs/google-progress-setup.md) and import/publish the reviewed manifests before running the frontend in API mode. A fresh backend release initializes all six published subjects; an existing publication still requires the explicit reviewed import/publish workflow when its content changes.

Open another terminal:

```bash
cd frontend
npm ci
cp .env.example .env.local
# Set VITE_GOOGLE_CLIENT_ID in .env.local before testing sign-in.
# For this FastAPI workflow, also set VITE_ACCOUNT_PROVIDER=api.
npm run dev
```

Open **http://localhost:5173**. Vite forwards `/api` calls to FastAPI at `127.0.0.1:8000`. The API docs are at **http://127.0.0.1:8000/docs**. The health endpoints are `/api/v1/health/live` and `/api/v1/health/ready`.

## GitHub Pages

The workflow in `.github/workflows/deploy-pages.yml` validates the published content, runs frontend lint and format checks, audits dependencies for high-severity issues, builds `frontend/`, and deploys `frontend/dist` when `main` is pushed. In the repository's **Settings → Pages**, select **GitHub Actions** as the source. The static build uses relative asset paths, so the same artifact works at `https://atulj98.github.io/thewhitecoder/` and at the custom domain root. Sheet links use hash-based routing because GitHub Pages does not provide an SPA route rewrite.

Only published subjects appear in the public catalog and open through direct sheet links. All six subjects are published. Reviewed files in `content/published/` are built as separate sheet chunks and loaded when a student opens that subject. Drafts in `content/drafts/` are never bundled. Google sign-in, question/topic completion, and private notes can use [Supabase Free](docs/free-google-login.md) directly from the frontend. The optional FastAPI account provider still supports the original [API setup](docs/google-progress-setup.md).

To preview the published Pages content locally without PostgreSQL, run `VITE_STATIC_SITE=1 npm run dev` from `frontend/` and open the local URL Vite prints (usually **http://localhost:5173/**). The DSA route is `/#/sheets/dsa`. Use the light/dark toggle in the header to test both themes; the choice is saved on that device.

### Launch on thewhitecoder.com

1. Build and review the static site with `VITE_STATIC_SITE=1 npm run build`, then push the reviewed commit to `main`. Wait for the Pages deployment to succeed.
2. In the repository's **Settings → Pages**, enter `thewhitecoder.com` under **Custom domain** and save it. This project uses a custom GitHub Actions workflow, so a `CNAME` file in the repository is ignored and is not needed.
3. At the DNS provider, add these four `A` records for the root (`@`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Add a `CNAME` record for `www` pointing to `atulj98.github.io` (without `/thewhitecoder`). Remove conflicting default root or `www` records. Avoid wildcard records.
4. Check DNS with `dig thewhitecoder.com +noall +answer -t A` and `dig www.thewhitecoder.com +noall +answer -t CNAME`. After GitHub's DNS check and certificate issuance, enable **Enforce HTTPS** in Pages settings. Check `https://thewhitecoder.com/` and `https://thewhitecoder.com/#/sheets/dsa`, plus the `www` redirect.

Domain verification in GitHub Pages settings is recommended to protect ownership. DNS and HTTPS activation can take time to propagate. GitHub Pages hosts the static frontend; initialize the Free Supabase project, enable Google, and configure the repository's public account variables before deploying account features.

## Prepare and publish sheet content

The DSA roadmap in `content/published/dsa.json` retains its supplied topic outline and existing stable question identities. Added coding questions were curated against official LeetCode and CSES catalogs. The five CS curricula are independently written prompts informed by first-party documentation and open university textbooks; their supporting references are recorded in the research report. Start with the study focus for each topic, then work through its questions in order.

Prepare future changes in `content/drafts/<slug>.json` (`dsa`, `cn`, `os`, `dbms`, `oops`, or `system-design`). Draft JSON files are ignored by Git; reviewed published copies are committed. If importing a supplied source document, preserve its actual ordering, titles, and links rather than inventing attributions. A minimal **shape example**, with placeholder titles to replace, is:

```json
{
  "manifest_version": 1,
  "slug": "dsa",
  "steps": [
    {
      "stable_key": "step-1",
      "title": "Replace with the PDF step title",
      "topics": [
        {
          "stable_key": "topic-1",
          "title": "Replace with the PDF topic title",
          "items": [
            {
              "stable_key": "item-1",
              "title": "Replace with the PDF resource title",
              "kind": "resource",
              "source_url": null,
              "content_url": null
            }
          ]
        }
      ]
    }
  ]
}
```

Keys use lowercase letters, digits, and hyphens and must be unique among siblings. Steps, topics, and items use their array order on the site. Both `source_url` (the practice problem) and `content_url` (the learning resource) may be `null` or an HTTP(S) link. `content_url: null` displays as `-` for a question; do not store the literal dash as a URL. Existing manifests can omit `content_url`. From `backend/` with its virtual environment active:

```bash
python -m app.content_cli validate ../content/drafts/dsa.json
python -m app.content_cli stage ../content/drafts/dsa.json
```

Inspect the staged `content/published/dsa.json` before committing and pushing it. The Pages deployment validates every published file; a bad manifest fails the build. To replace an existing published sheet after review, use `stage ... --replace`. Publication on Pages follows the Git commit and deployment.

For the local PostgreSQL API, import the same reviewed draft as a private version, then explicitly publish its printed revision number:

```bash
python -m app.content_cli import-draft ../content/drafts/dsa.json
python -m app.content_cli publish-db dsa 1
```

The database import does not expose a draft through the public API. Publishing a new revision switches the public pointer atomically and retains older revisions. The Pages and API publication commands are separate because they run on different hosts.

To show the linked DSA sheet through your **local PostgreSQL API**, first run `alembic upgrade head` for the new content-link column. Then run `python -m app.content_cli import-draft ../content/published/dsa.json` from `backend/`, followed by `python -m app.content_cli publish-db dsa <printed-revision-number>`. Refresh the frontend after publication. To inspect the same sheet without PostgreSQL, run `VITE_STATIC_SITE=1 npm run dev` in `frontend/` and open `http://localhost:5173/#/sheets/dsa` (or the port Vite prints).

If port 5432 is already in use, stop the other PostgreSQL service or change both the Compose host port and `DATABASE_URL`. The passwords in Compose and `.env.example` are strictly for local development; provision separate credentials for production.

If an editable install says `setup.py` or `setup.cfg` is missing despite finding `pyproject.toml`, check the Python and pip versions inside `(.venv)`. Older pip releases do not support the editable build interface used here. Upgrade pip in the virtual environment using the command above; if Python is below 3.11, recreate `.venv` with Python 3.11+ first. `alembic` becomes available only after the project installation succeeds.

## Checks

For the hosted API, PostgreSQL, custom API domain, and live Google sign-in,
follow [the production deployment guide](docs/production-deployment.md).
The root `render.yaml` supplies the API/database configuration and a repeatable
first-deployment initialization command.

```bash
cd frontend && npm run build && npm run lint && npm run format:check
cd ../backend && ruff check . && ruff format --check . && pytest -q
```

The database-backed test requires `docker compose up -d db` and `alembic upgrade head` first. CI creates a fresh PostgreSQL service for this.

## Content model

`sheet → published revision → ordered steps → ordered topics → ordered items`. The initial migration creates the five sheet records. Reviewed manifests can be staged for Pages or imported as private database revisions. Public catalog and detail API routes expose only explicitly published sheets.

## Next milestones

1. Review the expanded DSA questions with students, add original learning resources and explanations, then map the remaining four PDFs.
2. Add a browser-based admin editor and review workflow after the first PDF has established the content shape.
3. Extend Google login with manual sign-up or Facebook only after the initial account flow has been tested.
4. Add bookmarks and original learning notes after deploying and testing the private progress flow.

See the companion HLD/LLD PDF for the architecture and detailed rules.

## Publish to your GitHub repository

After extracting this project and creating an empty repository on GitHub, run these commands from its root:

```bash
git init -b main
git add .
git commit -m "chore: initialize study sheets app"
git remote add origin <your-repository-ssh-url>
git push -u origin main
```

Replace the placeholder with your actual repository URL. The `.gitignore` excludes local credentials, the Python environment, installed JavaScript packages, and build output.
