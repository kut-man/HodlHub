# HodlHub

[Link to website](https://hodl-hub.vercel.app/)
![screencapture-hodl-hub-screenshot](https://github.com/user-attachments/assets/e0d4deed-27bd-4621-855f-b5c7fc5e304a)

## Repository Structure

```text
HodlHub/
├── frontend/   # hodlhub-frontend — React, TypeScript, Vite, Tailwind CSS, shadcn/ui
└── backend/    # hodlhub-backend  — Java, Spring Boot, PostgreSQL
```

How the two talk to each other is in [AGENTS.md](./AGENTS.md).

## Local Development

### Backend (`hodlhub-backend`)

Needs JDK 25 or newer. Create `backend/src/main/resources/application-local.properties` (gitignored) with your local PostgreSQL, mail, and reCAPTCHA settings, then run:

```bash
cd backend
./mvnw spring-boot:run
```

Conventions and checks are in [backend/AGENTS.md](./backend/AGENTS.md).

### Frontend (`hodlhub-frontend`)

Create `frontend/.env` (gitignored) with `VITE_RECAPTCHA_SITE_KEY`, then run:

```bash
cd frontend
npm install
npm run dev
```

## Deployment

- **Frontend (Vercel):** Set `VITE_RECAPTCHA_SITE_KEY` to the reCAPTCHA site key. `vercel.json` in the main folder has the build settings and forwards `/api` to the backend.
- **Backend (Google Cloud Run):** Every merge to `main` builds `backend/Dockerfile` and deploys it. The database is on Neon.

## SQL Schema

![HoldHubSchema1](https://github.com/kut-man/HodlHub/assets/73386100/5c464902-9edf-41c4-9371-5260be718a3f)
