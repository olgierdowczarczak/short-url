# Short URL: server

NestJS API for the Short URL project. For a project overview, see the [root README](../README.md).

## Requirements

- Node.js 22
- npm 11.7.0 (same as the Dockerfile and CI; npm 10 resolves the lockfile differently)
- PostgreSQL 18 (local install, or just the `postgres` service from `../compose`)

## Setup

```bash
npm ci
cp .env.example .env   # fill in the values
```

### Environment variables

Validated at startup with Zod (`src/config/env.schema.ts`). The app fails fast if any value is missing or invalid.

| Variable         | Required | Default | Notes                     |
| ---------------- | -------- | ------- | ------------------------- |
| `PORT`           | no       | `3000`  |                           |
| `DB_HOST`        | yes      |         |                           |
| `DB_PORT`        | yes      |         |                           |
| `DB_USERNAME`    | yes      |         |                           |
| `DB_PASSWORD`    | yes      |         |                           |
| `DB_NAME`        | yes      |         |                           |
| `JWT_SECRET`     | yes      |         | at least 32 characters    |
| `JWT_EXPIRES_IN` | no       | `3600`  | token lifetime in seconds |

`NODE_ENV` is set by the runtime (Vitest, Dockerfile), not in env files.

Env files are loaded from `server/` in this order, and the first file to set a value wins:
`.env.<NODE_ENV>.local` → `.env.<NODE_ENV>` → `.env`. Missing files are skipped.

## Running

```bash
npm run migration:run   # apply database migrations
npm run start:dev       # watch mode
```

Swagger UI: `http://localhost:3000/docs`

Production build:

```bash
npm run build
npm run start:prod
```

## Database migrations

The schema is managed only by migrations (`synchronize` is off). The scripts build the app first, because the TypeORM CLI uses the compiled `dist/config/data-source.js`.

```bash
npm run migration:generate -- src/migrations/<Name>   # generate from entity changes
npm run migration:run
npm run migration:revert
```

## Tests

```bash
npm test            # unit tests
npm run test:cov    # unit tests with coverage
npm run test:e2e    # e2e tests (need a running Postgres)
```

E2E tests run against a real database. Put the test config in `.env.test.local` (or `.env.test`). The setup refuses to run unless `NODE_ENV=test` and `DB_NAME` ends with `_test`. Migrations are applied automatically before the tests.

## Code quality

```bash
npm run format        # Prettier (write)
npm run format:check  # Prettier (check, used in CI)
npm run lint          # oxlint
npx tsc --noEmit      # type check (includes tests)
```

## Project structure

```
src/
├── auth/        # register/login, JWT guard, @Public() and current-user handling
├── users/       # user entity, /users/me
├── links/       # link CRUD, alias validation, ownership
├── redirect/    # public GET /:code redirect
├── health/      # /health (Terminus, DB ping)
├── config/      # env schema, TypeORM, Swagger, security (helmet)
├── common/      # shared decorators
├── migrations/  # TypeORM migrations
└── utils/       # helpers (e.g. unique-violation detection)
test/            # e2e specs + global setup
```

## Docker

`Dockerfile` is a multi-stage build. On start, the container runs pending migrations and then the app. To run the full stack, see `../compose`.
