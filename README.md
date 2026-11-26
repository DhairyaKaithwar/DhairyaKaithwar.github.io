# Dhairya Kaithwar — Portfolio

Personal portfolio for a full-stack engineer building reliable backends, agentic AI systems, and the frontends on top of them. The site presents selected work, career history, skills, and lessons from production engineering.

**Live site:** [dhairyakaithwar.github.io](https://dhairyakaithwar.github.io/)

## What’s inside

- An animated introduction and portfolio homepage, with light and dark themes.
- Career timeline, selected work, skills, and contact links.
- Four “Museum of Failures” stories about engineering decisions and their outcomes.
- Responsive layouts, motion effects, and reduced-motion support.

## Tech stack

- **Frontend:** React 19, React Router, Tailwind CSS, GSAP, and Lenis.
- **Backend:** FastAPI with MongoDB via Motor and PyMongo.
- **Hosting:** GitHub Pages for the frontend, deployed by GitHub Actions.

## Run the frontend locally

Requirements: Node.js 20 and Corepack.

```bash
cd frontend
corepack enable
corepack prepare yarn@3.5.0 --activate
yarn install --immutable
yarn start
```

The development server is available at [http://localhost:3000](http://localhost:3000).

## Build and test

Run these commands from `frontend/`:

```bash
yarn build
yarn test
```

The build output is written to `frontend/build`. The build also copies `index.html` to `404.html` so GitHub Pages can serve client-side routes.

For browser-based QA and screenshots, start the development server and run these commands from the repository root:

```bash
node scripts/qa.mjs
node scripts/shoot.mjs local
```

The QA script uses Playwright and checks browser errors, scroll performance, keyboard focus, and sampled text contrast. The screenshot script saves captures under `.screenshots/`. Both scripts accept options documented at the top of their source files.

## Deploy

Pushing to `main` or manually running the **Deploy Portfolio** workflow builds the frontend and publishes it to GitHub Pages. The workflow installs dependencies from `frontend/yarn.lock` and does not deploy the backend.

## Optional backend

The standalone FastAPI app in `backend/` exposes `/api/` and MongoDB-backed `/api/status` endpoints. It is not required to run or deploy the portfolio frontend.

Requirements: Python and a reachable MongoDB instance.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export MONGO_URL="mongodb://localhost:27017"
export DB_NAME="portfolio"
uvicorn server:app --reload
```

`CORS_ORIGINS` is optional and defaults to `*`; set it to a comma-separated list of allowed origins when needed. The API is available at [http://localhost:8000](http://localhost:8000), with interactive documentation at `/docs`.

## Project layout

```text
.
├── .github/workflows/deploy.yml  # GitHub Pages deployment
├── backend/                      # Optional FastAPI app and route tests
├── frontend/
│   ├── public/                   # Static assets and HTML shell
│   └── src/
│       ├── components/           # Shared UI components
│       ├── pages/                # Home and story routes
│       ├── sections/             # Homepage sections
│       ├── content.js            # Portfolio copy and work data
│       └── stories.js            # Museum of Failures story data
└── scripts/                      # Browser QA, screenshots, and build server
```
