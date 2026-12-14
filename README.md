# Automating the API Lifecycle: Implementing CI/CD

A production-ready **Task Manager REST API** built with **Node.js, Express, and TypeScript**, featuring an automated **Continuous Integration and Continuous Deployment (CI/CD)** pipeline using **GitHub Actions** and **Vercel**.

- **Live Production API:** https://api-cicd-pipeline.vercel.app
- **Live Health Check:** https://api-cicd-pipeline.vercel.app/api/health
- **Live Tasks Endpoint:** https://api-cicd-pipeline.vercel.app/api/tasks

---

## 1. Chosen Tools & Stack

| Category | Tool / Technology | Why It Was Chosen |
| :--- | :--- | :--- |
| **API Runtime & Framework** | Node.js 22, Express, TypeScript | Lightweight, strongly typed REST API with clean separation of concerns. |
| **Testing Framework** | Vitest + Supertest | Fast unit testing for business logic and HTTP-level integration testing for API endpoints. |
| **CI/CD Platform** | **GitHub Actions** (`.github/workflows/ci-cd.yml`) | Native to GitHub repositories, supports branch triggers, manual triggers, artifact uploads, and gated deployment jobs. |
| **Deployment Target** | **Vercel** (Serverless Node.js) | Zero-downtime deployments, native CLI `--prebuilt` workflow, automatic HTTPS, and fast live demos. |

---

## 2. Project Structure (Separation of Concerns)

```text
api-cicd-pipeline/
├── .github/
│   └── workflows/
│       └── ci-cd.yml            # Automated CI/CD pipeline definition
├── src/
│   ├── config/
│   │   └── env.ts               # Centralized environment variable loading
│   ├── controllers/
│   │   ├── health.controller.ts # GET /api/health handler
│   │   └── task.controller.ts   # /api/tasks HTTP handlers
│   ├── middleware/
│   │   └── error.middleware.ts  # 404 & centralized error handler
│   ├── routes/
│   │   ├── health.routes.ts
│   │   └── task.routes.ts
│   ├── services/
│   │   └── task.service.ts      # Pure business logic & validation
│   ├── types/
│   │   └── task.ts              # TypeScript domain interfaces
│   ├── app.ts                   # Express application factory
│   └── server.ts                # Local HTTP server runner
├── tests/
│   ├── unit/
│   │   └── task.service.test.ts # Comprehensive unit tests
│   └── integration/
│       └── api.test.ts          # End-to-end API endpoint tests
├── .env.example                 # Environment variable template
├── package.json
├── tsconfig.json
├── vercel.json                  # Routes all paths to /api on Vercel
└── vitest.config.ts
```

---

## 3. API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API overview and available endpoints |
| `GET` | `/api/health` | Health check endpoint (returns `status: "ok"`, version, uptime, timestamp) |
| `GET` | `/api/tasks` | List all tasks (supports `?status=todo\|in-progress\|done` & `?priority=low\|medium\|high`) |
| `GET` | `/api/tasks/stats` | Aggregated task metrics and completion rate |
| `GET` | `/api/tasks/:id` | Retrieve a single task by ID |
| `POST` | `/api/tasks` | Create a new task (`title` required, optional `description`, `priority`) |
| `PATCH` | `/api/tasks/:id` | Update a task's title, description, status, or priority |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID |

---

## 4. Pipeline Walkthrough (Step-by-Step)

```text
Push to feature/* or main (or Manual Trigger)
  │
  ▼
[Phase 2: CI Job]
  1. Checkout code & setup Node.js 22 (with npm cache)
  2. Install dependencies (`npm ci`)
  3. Type-check TypeScript (`npm run typecheck`)
  4. Build API (`npm run build` → compiles to `dist/`)
  5. Run Unit Tests (`npm run test:unit`)          ──► Fails & stops immediately on error
  6. Run Integration Tests (`npm run test:integration`) ──► Fails & stops immediately on error
  7. Package deployable artifact (`api-dist.zip`) & upload to GitHub Actions Artifacts
  │
  ▼
[Phase 3: CD Gate]
  ✔ Did the CI job pass?
  ✔ Is the branch `main` (push or manual workflow_dispatch)?
  (If on `feature/*` or a PR, deployment is skipped safely.)
  │
  ▼
[Phase 3: CD Job]
  8. Verify required Vercel secrets exist
  9. Download & extract the verified `api-dist` artifact
 10. Install Vercel CLI (`vercel@41`)
 11. Pull production config (`vercel pull --yes --environment=production`)
 12. Build Vercel output (`vercel build --prod`)
 13. Deploy prebuilt artifact (`vercel deploy --prebuilt --prod --yes`)
 14. Post-Deployment Health Check:
     Polls `<DEPLOY_URL>/api/health` (up to 5 retries) and verifies HTTP 200 + `"status":"ok"`
```

---

## 5. How to Manually Trigger the Pipeline

The workflow includes the `workflow_dispatch` trigger so you can run it on demand at any time:

### Option A: Via GitHub Web UI
1. Open your repository on GitHub.
2. Click the **Actions** tab.
3. Select **API CI/CD Pipeline** in the left sidebar.
4. Click the **Run workflow** dropdown button.
5. Select the branch (choose `main` to run both CI and CD, or a feature branch to run CI only), optionally enter a reason, and click **Run workflow**.

### Option B: Via GitHub CLI (`gh`)
```bash
gh workflow run ci-cd.yml --ref main -f reason="Live demo trigger"
```

---

## 6. Local Development & Testing

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env

# 3. Run in development mode (hot reload)
npm run dev

# 4. Run typecheck and production build
npm run typecheck
npm run build

# 5. Run all tests (unit + integration)
npm test
```

---

## 7. Setup & Live Demo Guide (Deliverable #5)

### One-Time Setup
1. **Create a GitHub repository** and push this project to `main`:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial API and CI/CD pipeline"
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Link the project on Vercel** (run locally once):
   ```bash
   npx vercel login
   npx vercel link
   ```
   This creates `.vercel/project.json` containing your `orgId` and `projectId`.
3. **Create a Vercel Access Token**:
   Go to [Vercel Account Tokens](https://vercel.com/account/tokens) and create a new token.
4. **Add GitHub Repository Secrets** (`Settings → Secrets and variables → Actions → New repository secret`):
   - `VERCEL_TOKEN`: Your Vercel personal/team token
   - `VERCEL_ORG_ID`: `orgId` from `.vercel/project.json`
   - `VERCEL_PROJECT_ID`: `projectId` from `.vercel/project.json`
   - *(Optional)* `VERCEL_AUTOMATION_BYPASS_SECRET`: Only needed if Vercel Deployment Protection is enabled on your project.

### Running the Live Demo
1. Make a small visible change — for example, bump `APP_VERSION` in `src/config/env.ts` from `'1.0.0'` to `'1.0.1'`.
2. Commit and push to `main`:
   ```bash
   git add src/config/env.ts
   git commit -m "chore: bump API version to 1.0.1 for live CD demo"
   git push origin main
   ```
3. Open **GitHub → Actions → API CI/CD Pipeline** to watch:
   - **CI** build the API, run unit & integration tests, and upload `api-dist.zip`.
   - **CD** deploy the prebuilt artifact to Vercel and verify `/api/health` returns `200 OK`.
4. Open `https://<your-vercel-domain>/api/health` in your browser to see `"version": "1.0.1"` live!
