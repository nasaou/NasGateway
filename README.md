<picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/hero-dark.svg"><img alt="NasGateway: cache hit 1.3 ms median, uncached 54 ms (was 84 ms), 300 requests per run on a laptop." src="docs/images/readme/hero.svg" width="100%"></picture>

<br>

## What it does

NasGateway sits in front of your microservices. You add an endpoint in the dashboard, say which methods it allows, and where it forwards to. The gateway then checks the API key or JWT, applies the rate limit, and either answers from the Redis cache or forwards the request upstream.

Every request is written to a live log you can watch in the dashboard. If an upstream is unreachable, the gateway can send an email alert through Resend.

## Numbers

Measured on one laptop with the real gateway, Redis and PostgreSQL. The upstream is a small local server that waits 50 ms before it answers. 300 GET requests per case after 20 warm-up requests, one worker, one request at a time.

| Case | Median | p95 |
|---|---|---|
| Cache hit | 1.3 ms | 1.6 ms |
| Uncached, before the fix | 84.1 ms | 90.6 ms |
| Uncached, after the fix | 54.2 ms | 55.4 ms |

The fix: the gateway used to create a new HTTP client for every proxied request. It now reuses one. With an upstream that answers instantly, the gateway's own cost per uncached request went from 31.4 ms to 2.3 ms.

Limits: everything ran on one machine over localhost, with a simulated upstream and no concurrent load. Real network latency will dominate these numbers. Treat them as a comparison between cached and uncached, not as a capacity figure.

## Run it

```bash
git clone https://github.com/nasaou/NasGateway && cd NasGateway
# create .env with RESEND_API_KEY (only needed for email alerts)
docker compose up --build
```

Dashboard at `localhost:3000`, API docs at `localhost:8000/docs`.

## Where things are

| Path | What it does |
|---|---|
| `backend/app/api/gateway.py` | Catches every request, checks rules, caches, forwards |
| `backend/app/modules/` | Authentication, caching, config loading, rate limiting |
| `backend/app/core/` | Redis, database, log streaming, email alerts |
| `frontend/` | React dashboard |

## Not done yet

Key rotation and auditing, health and metrics endpoints, CI. No load test with many clients yet.
