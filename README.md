<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/logo-dark.svg">
    <img alt="HodlHub" src="./.github/logo-light.svg" width="275">
  </picture>
</h1>

[![CI](https://github.com/kut-man/HodlHub/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/kut-man/HodlHub/actions/workflows/ci.yml)

A crypto portfolio tracker. Record what you bought and sold, and see what it is worth now, how much you made, and how that changed over time.

**[hodl-hub.vercel.app](https://hodl-hub.vercel.app)**

![A portfolio with its total, profit, history chart, allocation and assets](./frontend/tests/screenshots/portfolio.png)

## Features

- Several portfolios per account, each with its own transactions
- Live prices, with changes over 1 hour, 24 hours and 7 days
- Profit and loss from average cost, both realized and unrealized
- Value history in intervals from 5 minutes to 1 day, and allocation by coin
- One click hides all balances
- Sign-up with email verification

## Architecture

```mermaid
flowchart LR
  Browser --> Vercel["Vercel<br/>React app"]
  Vercel -- "/api" --> Run["Cloud Run<br/>Spring Boot API"]
  Run --> Neon[("Neon<br/>PostgreSQL")]
  Run --> Binance["Binance<br/>market data"]
```

| | Built with |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, TanStack Query, Tailwind CSS, shadcn/ui |
| **Backend** | Java 25, Spring Boot 4, Spring Security, JPA, PostgreSQL |
| **Tests** | JUnit, Playwright visual tests |

Some decisions worth knowing:

- **Entered numbers stay exact.** Quantities and prices travel as text and are stored as decimals, so `0.0000005` never becomes `5e-7`.
- **Binance is asked once for everyone.** Prices are shared for 30 seconds, and the backend backs off when Binance asks it to.
- **An outage doesn't look like a loss.** If prices can't be loaded, an open page keeps its last values and says how old they are, instead of showing $0.
- **The browser sees one domain.** Vercel forwards `/api` to the backend, so the login cookie is not a third-party cookie.

## Run it locally

You need JDK 25 or newer, Node.js 24 and PostgreSQL.

**1. Backend settings.** Create `backend/src/main/resources/application-local.properties`. Git ignores it.

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/postgres
spring.datasource.username=postgres
spring.datasource.password=postgres

# Required to start, but any text will do
google.recaptcha.secret=your-recaptcha-v3-secret

# Sends the code that confirms a new account
spring.mail.username=you@gmail.com
spring.mail.password=your-gmail-app-password
```

A new database has no users, so you need a real reCAPTCHA v3 key and real mail settings to create the first account and see a portfolio.

**2. Start the backend** on `localhost:8080`. The first time, let it create the tables:

```bash
cd backend
SPRING_SQL_INIT_MODE=always ./mvnw spring-boot:run
```

> [!WARNING]
> `SPRING_SQL_INIT_MODE=always` deletes all HodlHub data and starts over. After the first time, run only `./mvnw spring-boot:run`.

**3. Start the frontend** on `localhost:5173`. To sign up, put your reCAPTCHA site key into `frontend/.env` as `VITE_RECAPTCHA_SITE_KEY`.

```bash
cd frontend
npm install
npm run dev
```

## Checks

The visual tests need a browser. Install it once:

```bash
(cd frontend && npx playwright install chromium)
```

Then run:

```bash
(cd backend && ./mvnw verify)
(cd frontend && npm run lint && npm run typecheck && npm run test:visual)
```

The backend tests need PostgreSQL to be running. CI runs everything on every pull request. Screenshots are compared only there, because every system draws text differently.

## Deployment

Every merge to `main` deploys both sides.

| | Where | Settings |
| --- | --- | --- |
| **Frontend** | Vercel, root directory `frontend` | `VITE_RECAPTCHA_SITE_KEY` |
| **Backend** | Google Cloud Run, from `backend/Dockerfile` | `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `SPRING_MAIL_PASSWORD`, `RECAPTCHA_SECRET_KEY` |

## Conventions

- [API](./AGENTS.md): numbers, dates and errors between the two sides
- [Frontend](./frontend/AGENTS.md) and [design](./frontend/DESIGN.md)
- [Backend](./backend/AGENTS.md)
