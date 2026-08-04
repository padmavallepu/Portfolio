# Alex Rivera — Personal Portfolio Website

A full-stack portfolio site: projects and skills are stored in a MySQL
database and served through a REST API, with a small admin panel for
managing content — no code changes needed to add a new project.

## Features

- **Frontend**: responsive HTML/CSS/JS site (hero, projects, skills, about,
  contact) — no build step required.
- **Backend**: Node.js/Express REST API.
- **Database**: MySQL, storing projects, skills, and contact messages.
- **Admin panel** (`/admin.html`): password-protected page to add, edit, and
  delete projects and skills, and read messages sent through the contact
  form — this is what makes the "database-backed" part real instead of a
  hardcoded projects array.
- **Contact form** that writes messages into the database.

## Tech stack

| Layer    | Choice                                  |
|----------|-------------------------------------------|
| Frontend | HTML, CSS, vanilla JavaScript              |
| Backend  | Node.js, Express                           |
| Database | MySQL (via `mysql2`)                       |
| Auth     | JWT for the admin panel (single owner, no user table) |

## Project structure

```
portfolio-site/
├── backend/
│   ├── server.js            # Express app + static file serving
│   ├── config/
│   │   ├── db.js             # MySQL connection pool
│   │   ├── initSchema.js     # Creates tables on startup if missing
│   │   ├── schema.sql        # Same schema, for manual setup/reference
│   │   └── seed.js           # Populates placeholder projects & skills
│   ├── middleware/adminAuth.js
│   └── routes/
│       ├── admin.js          # POST /api/admin/login
│       ├── projects.js       # GET (public) + POST/PUT/DELETE (admin)
│       ├── skills.js         # GET (public) + POST/DELETE (admin)
│       └── messages.js       # POST (public) + GET (admin)
├── frontend/
│   ├── index.html
│   ├── admin.html
│   ├── css/
│   └── js/
├── Procfile                  # For Heroku-style deploys
└── README.md
```

## Getting started locally

### 1. Create the database

```sql
CREATE DATABASE portfolio_db;
CREATE USER 'portfolio_user'@'localhost' IDENTIFIED BY 'your-password';
GRANT ALL PRIVILEGES ON portfolio_db.* TO 'portfolio_user'@'localhost';
FLUSH PRIVILEGES;
```

(The app auto-creates the tables on first run — `schema.sql` is there for
reference or manual setup.)

### 2. Configure environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your real DB credentials, a random `JWT_SECRET`, and an
`ADMIN_PASSWORD` you'll use to log into `/admin.html`.

### 3. Install and run

```bash
npm install
npm run seed     # optional: adds placeholder projects/skills
npm start
```

Visit **http://localhost:3000** for the site and
**http://localhost:3000/admin.html** for the admin panel.

### 4. Make it yours

- Edit the name, hero copy, and about section directly in
  `frontend/index.html`.
- Log into `/admin.html` and replace the placeholder projects with your own
  (or edit `backend/config/seed.js` before seeding).

## Deploying

You need somewhere to run the Node process *and* a MySQL database it can
reach. A few realistic paths, from simplest to most flexible:

### Option A — Railway or Render (recommended)

Both support deploying a Node app **and** provisioning a database from the
same dashboard, which matters here since this app needs a persistent MySQL
connection (not just static hosting).

1. Push this repo to GitHub (see below).
2. On [Railway](https://railway.app) or [Render](https://render.com), create
   a new project from your GitHub repo.
3. Set the **root/start directory** to `backend`, start command `node server.js` (Render) or let Railway auto-detect it.
4. Add a MySQL database from the same dashboard (Railway has a one-click
   MySQL plugin; Render's managed databases are Postgres-only, so on Render
   use an external MySQL like [PlanetScale](https://planetscale.com)'s free tier instead).
5. Set the environment variables from `.env.example` (`DB_HOST`, `DB_USER`,
   `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `ADMIN_PASSWORD`) using the values
   the database dashboard gives you.
6. Deploy. Run `npm run seed` once via the platform's shell/console to
   populate initial content.

### Option B — Heroku

Heroku's own MySQL add-ons are paid; pair it with a free external MySQL
(e.g. PlanetScale or Aiven) instead:

```bash
heroku create your-portfolio-name
heroku config:set JWT_SECRET=... ADMIN_PASSWORD=... DB_HOST=... DB_USER=... DB_PASSWORD=... DB_NAME=...
git push heroku main
```

The included `Procfile` (`web: node backend/server.js`) tells Heroku how to
start it.

### Option C — Vercel / Netlify

These platforms are built for static sites and serverless functions rather
than a long-running Express server with a persistent DB pool, so this app
needs light rework to fit their model (converting the Express routes into
serverless functions). If you want the simplest path on one of these
platforms, it's more natural to deploy the `frontend/` folder there as a
static site and run the `backend/` API separately on Railway/Render, pointing
the frontend's `fetch()` calls at that API's URL instead of a relative path.

## Pushing to GitHub

```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
