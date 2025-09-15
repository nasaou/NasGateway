# NasGateway: An Enterprise-Ready API Gateway

NasGateway is a powerful, enterprise-ready API gateway and operational dashboard designed to provide secure, observable, and configurable service routing. It centralizes critical functionalities like upstream proxying, authentication (API keys and optional JWT), caching, rate limiting, and CORS. With real-time logs streaming and email alerting, it simplifies the management and monitoring of your microservices architecture.

## 🌟 Key Features

  * **Centralized Endpoint Management:** Easily define external-facing endpoints that proxy to internal microservices through a user-friendly dashboard. Configure each endpoint with specific allowed methods, authentication requirements, and caching policies.
  * **Robust Security:** Secure your services with optional **API key authentication** and **JWT validation**, ensuring only authorized traffic reaches your backend.
  * **Performance & Resilience:** Implement **rate limiting** to protect against malicious traffic and prevent service overload. Utilize **response caching** with customizable TTL (Time-to-Live) to reduce latency and decrease load on your upstream services.
  * **Real-time Observability:** Gain instant insights with a live logs streaming feature powered by WebSockets. The dashboard provides a real-time view of all incoming requests and system events.
  * **Proactive Alerting:** Configure **email alerts** via the Resend API to be notified immediately when a target microservice becomes unreachable. This ensures you can respond to service disruptions promptly.
  * **Developer-Friendly Stack:** The project is built with a modern, production-ready stack: **FastAPI** for the backend, **React + TypeScript** for the frontend, **Postgres** for persistent data, and **Redis** for high-speed caching and state management.

-----

## 🏗️ Architecture

NasGateway's architecture is built on a set of interconnected Docker containers, orchestrated by Docker Compose. This modular design ensures each service is isolated, scalable, and easy to manage.

The system consists of the following core components:

  * **Frontend (Dashboard):** A React application served by Nginx that provides the administrative interface for managing the gateway. It communicates with the backend via REST APIs and a dedicated WebSocket connection for logs.
  * **Backend (Gateway):** A FastAPI application that serves as the core of the gateway. It handles all incoming traffic, applies configured rules, and proxies requests to the appropriate upstream microservices. It's also responsible for managing configuration and streaming logs.
  * **PostgreSQL:** A persistent database that stores all critical configuration data, including defined endpoints, API keys, and global settings.
  * **Redis:** An in-memory data store used for high-performance operations, including response caching, rate limiting, connection tracking, and temporary state for email alert deduplication.

-----

## 📊 Architectural Diagram

![Architectural Diagram](diagram.png)

-----

## 📦 Services

The project's services are defined in `docker-compose.yml`, simplifying the setup process.

  * `gateway`: The FastAPI backend service.
      * Builds from `./backend` directory.
      * Exposes port `8000`.
      * Depends on `db` and `redis`.
  * `dashboard`: The React frontend service.
      * Builds from `./frontend` directory.
      * Exposes port `3000`.
      * Depends on `gateway`.
  * `db`: The PostgreSQL database service.
      * Uses the `postgres:14-alpine` image.
      * Uses a persistent volume for data.
  * `redis`: The Redis cache service.
      * Uses the `redis:6-alpine` image.
      * Uses a persistent volume for data.

-----

## ⚙️ Environment and Secrets

For security, sensitive information is managed via a `.env` file, which is kept out of version control. The recommended `.env` structure is provided in the documentation.

  * `RESEND_API_KEY`: A critical secret used for sending email alerts.
  * `DATABASE_URL` and `REDIS_URL`: Connection strings for the databases.
  * `DASHBOARD_ORIGINS`: Defines allowed CORS origins for the frontend.

-----

## 🚀 Setup and Quickstart

**Prerequisites:** Docker Desktop and Git.

1.  **Clone the Repository:**
    ```bash
    git clone <your_repo_url>
    cd NasGateway
    ```
2.  **Create `.env` File:**
      * Copy the example provided in the documentation and fill in your `RESEND_API_KEY`.
3.  **Run with Docker Compose:**
    ```bash
    docker compose up --build
    ```
4.  **Access the Services:**
      * **Dashboard:** `http://localhost:3000`
      * **Backend API:** `http://localhost:8000`
      * **API Docs:** `http://localhost:8000/docs`
      * **WebSocket Logs:** `ws://localhost:8000/ws/logs`

-----

## 👨‍💻 Local Development (without Docker)

If you prefer to run services locally outside of Docker, follow these steps:

  * **Backend:** Requires Python 3.11, PostgreSQL, and Redis. Install dependencies with `pip install -r requirements.txt` and run with `uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`.
  * **Frontend:** Requires Node 20.x. From the `frontend/` directory, run `npm install` followed by `npm run dev`.

-----

## 🛡️ Security and Hardening

  * Always use a `.env` file for secrets and add it to your `.gitignore`.
  * Regularly update dependencies and base Docker images to patch vulnerabilities.
  * For production, consider using a dedicated secrets manager.

-----

## 🆘 Troubleshooting

  * **Connection Issues:** Verify port mappings and check for CORS errors in your browser's developer tools.
  * **Email Alerts:** Ensure `RESEND_API_KEY` is set and both `email_alerts_enabled` and `alert_email` are configured in the settings.
  * **Database/Redis:** Check container logs for connection errors; the backend includes retries to handle temporary issues.

-----

## 🗺️ Roadmap

  * Refine API-key management with better UX for rotation and auditing.
  * Implement health and metrics endpoints for advanced monitoring (e.g., Prometheus/OpenTelemetry).
  * Add CI/CD pipelines and environment-specific Docker Compose overrides.


-----

**Command Quick Reference**

| Command                        | Description                                 |
| ------------------------------ | ------------------------------------------- |
| `docker compose up --build`    | Build and run all services                  |
| `docker compose down`          | Stop and remove containers                  |
| `docker compose logs -f gateway` | Tail the logs for the gateway service       |
| `http://localhost:3000`        | Access the dashboard                        |
| `http://localhost:8000/docs`   | Access the OpenAPI documentation            |