# HireSphere

Intelligent recruitment and workforce management platform featuring AI-powered resume screening, applicant tracking, interview scheduling, employee management and HR analytics.

## Quickstart

Requires Node.js 20 or newer. No external packages are needed.

```bash
npm test        # run the test suite
npm start       # start the API server (default port 3000)
```

## Configuration

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP listen port |
| `NODE_ENV` | `development` | `development`, `test`, or `production` |
| `DATA_DIR` | `./data` | Directory for persisted data |
| `PERSIST_DATA` | `false` | Persist store snapshots atomically to `DATA_DIR/store.json` |
| `SESSION_SECRET` | dev default | HMAC key for signed tokens (32+ chars required in production) |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed browser origins |

## Architecture

HireSphere uses a layered, zero-dependency Node.js ESM architecture:

- `src/core/` — shared primitives (errors, validation, configuration, logging, query helpers)
- `src/storage/` — in-memory repositories with optional atomic JSON-file persistence
- `src/domain/` — domain entities and lifecycle rules
- `src/services/` — business logic independent of transport
- `src/http/` — router, middleware and HTTP adapters
- `src/api/` — REST endpoint registration
- `test/` — unit and integration tests using the built-in `node:test` runner

## Progress

See [PROGRESS.md](PROGRESS.md) for the complete list of delivered improvements and pull requests.
