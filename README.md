# Short URL

[![Short URL CI](https://github.com/olgierdowczarczak/short-url/actions/workflows/ci.yml/badge.svg)](https://github.com/olgierdowczarczak/short-url/actions/workflows/ci.yml)

URL shortener REST API built with NestJS, PostgreSQL and TypeORM. Users register, create short links (optionally with a custom alias and an expiration date) and track clicks. Anyone can follow a short link.

## Features

- **Short links**: random codes or custom aliases (`[A-Za-z0-9_-]{3,32}`, reserved words blocked)
- **Expiration**: expired links return `410 Gone`
- **Click tracking**: each redirect increments the link's click counter
- **Auth**: registration and login with JWT; passwords hashed with argon2
- **Ownership**: users only see their own links (other users' links return `404`)
- **Rate limiting**: global limit plus stricter limits on auth and link creation
- **Security headers**: helmet
- **API docs**: Swagger UI at `/docs`
- **Health check**: `/health` (Terminus, includes a DB ping)

## Tech stack

| Area      | Tools                                                 |
| --------- | ----------------------------------------------------- |
| Framework | NestJS 12 (ESM), Express 5, TypeScript                |
| Database  | PostgreSQL 18, TypeORM (migrations, no `synchronize`) |
| Config    | `@nestjs/config` + Zod validation                     |
| Auth      | `@nestjs/jwt`, argon2, global JWT guard + `@Public()` |
| Tests     | Vitest (unit + e2e on a real Postgres), Supertest     |
| Quality   | oxlint, Prettier, `tsc --noEmit`                      |
| Infra     | Docker (multi-stage), Docker Compose, GitHub Actions  |

## Repository layout

```
.
├── .github/workflows/ci.yml   # CI: format, lint, type check, unit tests, build, e2e
├── compose/                   # Docker Compose setup (API + Postgres)
└── server/                    # NestJS application (see server/README.md)
```

## Quick start (Docker Compose)

```bash
cd compose
cp .env.example .env   # fill in the values; JWT_SECRET must be at least 32 characters
docker compose up -d --build
```

Database migrations run automatically when the container starts.

- API: `http://localhost:<SERVER_PORT>`
- Swagger: `http://localhost:<SERVER_PORT>/docs`
- Health: `http://localhost:<SERVER_PORT>/health`

To run the API locally without Docker, see [server/README.md](server/README.md).

## API overview

| Method | Path             | Auth   | Description                          |
| ------ | ---------------- | ------ | ------------------------------------ |
| POST   | `/auth/register` | public | Create an account                    |
| POST   | `/auth/login`    | public | Log in and get a JWT                 |
| GET    | `/users/me`      | JWT    | Current user                         |
| POST   | `/links`         | JWT    | Create a short link                  |
| GET    | `/links`         | JWT    | List your links                      |
| GET    | `/links/:code`   | JWT    | Get one of your links                |
| GET    | `/:code`         | public | Redirect (`302`) to the original URL |
| GET    | `/health`        | public | Health check                         |

The full schema is in Swagger at `/docs`.

## CI

GitHub Actions runs on pushes and pull requests to `main` and `development`:

1. **server-checks**: Prettier, oxlint, type check, unit tests, build
2. **server-e2e**: e2e tests against a Postgres service container (runs only if checks pass)

## License

[MIT](LICENSE)
