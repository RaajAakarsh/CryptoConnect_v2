# CryptoConnect v2

A real-time cryptocurrency market tracker, watchlist manager, and price alert engine built with an event-driven microservices architecture.

## Key Features

- **Real-Time Market Feed:** Streams live USDT spot prices from Binance WebSockets, caches snapshots in Redis Hashes, and fans out updates to browser clients over WebSockets (`/ws/market`).
- **Dual-Source Market Data:** Combines CoinGecko macro metadata (market cap, rank, logos, 24h stats refreshed every 10 minutes via BullMQ) with sub-second Binance ticker updates.
- **ZSET-Powered Price Alerts:** Stores alert definitions in MongoDB (source of truth) and indexes active thresholds in **Redis Sorted Sets (`alerts:<SYMBOL>:<above|below>`)** for `O(log N + M)` price evaluation, with startup index rebuilding and atomic MongoDB state transitions.
- **Alert Lifecycle & Popups:** Supports creating, pausing, resuming, editing, and deleting alerts, with **Sonner** toast notifications for user actions and triggered alerts.
- **Authentication & Watchlists:** JWT-based authentication (`bcrypt` password hashing) and per-user watchlists persisted in MongoDB with compound unique indexes.
- **Observability & CI:** Multi-registry Prometheus metrics across all backend/worker services, Grafana dashboards, Docker Compose orchestration, and GitHub Actions CI.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, React Router 7, Sonner, Nginx (reverse proxy for `/api/` and `/ws/`)
- **Backend & Workers:** Node.js 24, Express 5, `ws` (WebSockets), Mongoose (MongoDB), JWT, `bcrypt`
- **Cache, Broker & Queues:** Redis 7 (with AOF persistence), BullMQ
- **Monitoring:** Prometheus, Grafana, `prom-client`, Node Exporter, Redis Exporter
- **DevOps:** Docker, Docker Compose, GitHub Actions

---

## Architecture Overview

1. **Macro Ingestion (`market-worker`):** BullMQ scheduler fetches top coin metadata from CoinGecko every 10 minutes and caches it in Redis (`market:coingecko`).
2. **Live Stream (`binance-worker`):** Dynamically maps CoinGecko coins to active Binance USDT spot pairs (`market:binance:mapping`), subscribes to Binance WebSocket ticker streams, normalizes ticks, updates Redis (`HSET market:binance`), and publishes to Redis Pub/Sub (`market:ticker`).
3. **Web & WebSocket Server (`backend`):** Serves REST APIs (`/api/*`) and subscribes to `market:ticker` via a duplicated Redis client to broadcast live prices to connected browsers (`/ws/market`).
4. **Alert Engine (`alert-worker` & `alert-processor`):**
   - `alert-worker` rebuilds Redis ZSET indexes from MongoDB on startup, listens to `market:ticker`, queries matching thresholds via `ZRANGEBYSCORE`, atomically marks triggered alerts in MongoDB, removes them from Redis, and enqueues jobs to BullMQ (`alerts`).
   - `alert-processor` consumes queued alert jobs asynchronously.

---

## Services (`docker-compose.yml`)

| Service | Role | Exposed Port |
| :--- | :--- | :--- |
| `frontend` | React production build + Nginx reverse proxy | `80` |
| `backend` | Express REST API + `/ws/market` WebSocket server | Internal (`3000`) |
| `market-worker` | Scheduled CoinGecko metadata refresh | Internal (`9102` metrics) |
| `binance-worker` | Binance WebSocket ingestion & normalization | Internal (`9103` metrics) |
| `alert-worker` | Real-time ZSET alert evaluation | Internal (`9104` metrics) |
| `alert-processor` | BullMQ triggered-alert job consumer | Internal (`9105` metrics) |
| `redis` | Cache, Pub/Sub, BullMQ, ZSETs (AOF enabled) | Internal (`6379`) |
| `prometheus` | Scrapes app, worker, and Redis metrics | `127.0.0.1:9090` |
| `grafana` | Metrics visualization dashboards | `127.0.0.1:3001` |

---

## Getting Started (Docker)

### 1. Clone the repository
```bash
git clone https://github.com/RaajAakarsh/CryptoConnect_v2.git
cd CryptoConnect_v2
```

### 2. Configure environment variables
Create `Backend/.env` using `Backend/.env.example` as a template:
```env
PORT=3000
DB_URL=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
COINGECKO_URL=https://api.coingecko.com/api/v3/coins/markets
COINGECKO_API_KEY=<your-coingecko-api-key>
BINANCE_EXCHANGE_INFO_URL=https://api.binance.com/api/v3/exchangeInfo
BINANCE_WS_URL=wss://stream.binance.com:9443/ws
MARKET_COIN_LIMIT=250
```

### 3. Build and start all containers
```bash
docker compose up --build -d
```

### 4. Access the app
- **Web App:** `http://localhost` (or `http://<EC2_PUBLIC_IP>`)
- **Prometheus:** `http://localhost:9090`
- **Grafana:** `http://localhost:3001`

---

## API Endpoints

- **Auth:** `POST /api/auth/signup`, `POST /api/auth/signin`
- **Market:** `GET /api/coins`
- **Watchlist (JWT):** `GET /api/watchlist`, `POST /api/watchlist`, `DELETE /api/watchlist/:coinGeckoId`
- **Alerts (JWT):** `GET /api/alerts`, `POST /api/alerts`, `PATCH /api/alerts/:id`, `PATCH /api/alerts/:id/pause`, `PATCH /api/alerts/:id/resume`, `DELETE /api/alerts/:id`
- **WebSocket:** `WS /ws/market`