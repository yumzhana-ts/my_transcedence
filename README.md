# 🐋 Project Overview

This project is a full-stack solution built with **Next.js** (frontend & backend), **PostgreSQL**, and **Prisma ORM**, featuring a structured API layer. It includes:

* **Bootstrap** for styling
* **Swagger** for API documentation
* **Caddy** for HTTPS and serving both static & dynamic pages

The architecture supports dynamic pages through Next.js and static files via `/srv`, with a clear routing system.

---

# ⚙️ Project Setup

### Initial Setup

```bash
make setup
```

* Creates folders required for Docker volumes
* Default volumes path: `VOLUMES_BASE="$HOME/data"`

### Cleanup

```bash
make cleanall
```

* Removes everything: database, folders, and volumes

---

# 🐳 Docker Setup

Current Docker Compose architecture:
![Docker Architecture](docker-compose.png)

**Routing Overview:**

* `/api/*` → backend:3000
* `/_next/*`, `/public/*`, `/admin/*`, `/swagger*` → frontend:3000
* Catch-all → frontend:3000
* `/` → static files from `/srv`, fallback to `index.html`

---

# 🔹 Backend

Next.js powers the backend API layer, integrated with **Prisma ORM**. All API requests under `/api/*` are routed here:

```nginx
/api/* {
    reverse_proxy backend:3000
}
```

---

# 🔹 API Layer

* **Location:** `pages/api/`
* Each file/folder represents an endpoint
* `[param]` is used for dynamic segments
* Each file exports standard HTTP method handlers (`GET`, `POST`, etc.)
* Server-side only: can access DB or secrets
* Called from frontend via `fetch('/api/...')`

**Example Structure:**

```
pages/api/
├── auth/
│   ├── [id].ts
│   ├── login.ts
│   ├── logout.ts
│   ├── me.ts
│   ├── password.ts
│   └── register.ts
├── users.ts
└── docs.ts
```

> Auth currently restricts user data visibility to admins, but can be adjusted easily.

---

# 🔹 Frontend Structure

Organized into **components**, **hooks**, and **pages**, integrated with Bootstrap.

### Hooks (`hooks/`)

* `useAuth.ts` – authentication state & login/logout
* `useProfile.ts` – fetch/update user profile
* `useUsers.ts` – fetch/manage users list
* `useGroups.ts` – group management

### Components (`components/`)

* `AdminLayout.tsx` – admin page wrapper
* `AdminSidebar.tsx` – sidebar navigation
* `UserModals.tsx` – modal dialogs for users/groups
* `UsersTable.tsx` – table view of users

### Pages (`pages/`)

* `login.tsx` – login page
* `profile.tsx` – user profile page
* `swagger.tsx` – API documentation
* `pages/admin/` – admin-specific pages

**Folder Overview:**

```
components/
└── admin/
    ├── AdminLayout.tsx
    ├── AdminSidebar.tsx
    ├── UserModals.tsx
    └── UsersTable.tsx

hooks/
├── useAuth.ts
├── useProfile.ts
└── useUsers.ts

pages/
├── admin/
├── login.tsx
├── profile.tsx
└── swagger.tsx
```

---

# 🗄️ Database

* **PostgreSQL** with **Prisma ORM**
* Initialization scripts run on first setup
* Models processed via Prisma (migrations not yet applied)
* Sessions/cookies are managed for user authentication

Database schema:
![Database Schema](database.jpg)

---

# 🔐 Caddy Configuration

### HTTP → HTTPS

All requests on HTTP (`localhost:80`) are redirected to HTTPS (`https://localhost:8443{uri}`).

### HTTPS Routing

| Path Pattern     | Target               | Description                                     |
| ---------------- | -------------------- | ----------------------------------------------- |
| `/api/*`         | `backend:3000`       | API requests (Prisma + DB)                      |
| `/_next/*`       | `frontend:3000`      | Next.js internal assets                         |
| `/public/*`      | `frontend:3000`      | Static frontend assets                          |
| `/admin/*`       | `frontend:3000`      | Admin pages                                     |
| `/swagger*`      | `frontend:3000`      | Swagger API documentation                       |
| `/*` (catch-all) | `frontend:3000`      | Frontend dynamic routing                        |
| `/`              | `/srv` static folder | Static root files with fallback to `index.html` |

**Example Caddyfile:**

```caddyfile
http://localhost:80 {
    redir https://{host}:8443{uri}
}

https://localhost:443 {
    handle_path /api/* {
        reverse_proxy backend:3000
    }

    handle_path /_next/* /public/* /admin/* /swagger* {
        reverse_proxy frontend:3000
    }

    handle {
        reverse_proxy frontend:3000
    }

    handle_path / {
        root * /srv
        try_files {path} /index.html
    }

    tls internal
    log
}
```

---

# 🚀 Current Functionality

* **Main page**: static welcome page
* **Swagger API docs**: [https://localhost:8443/swagger](https://localhost:8443/swagger)
* **Login page**: simple login with modal registration → [https://localhost:8443/login](https://localhost:8443/login)
* **Profile page/modal**: view/update profile → [https://localhost:8443/profile](https://localhost:8443/profile)
* **Admin pages**: user management → [https://localhost:8443/admin/users](https://localhost:8443/admin/users)

> Currently, **only admin can see content**.
> To get admin access:
>
> 1. Register with `admin@admin.com`
> 2. Run the script `adminrole.sh` to grant admin privileges


# 🔧 Extending the Architecture (Docker + Caddy)

This setup is designed to be **easily extensible**. New services can be added as separate Docker containers and integrated into the existing routing and network without major changes.

---

## 🐳 Adding a New Service

To extend the system, you can define a new container in `docker-compose.yml`.

**Example: adding a microservice (`analytics`)**

```yaml
analytics:
  build: ./analytics
  container_name: analytics
  ports:
    - "4000:4000"
  networks:
    - app-network
```

> All services should use the same Docker network (e.g. `app-network`) to allow internal communication via container names.

---

## 🌐 Networking

All containers share a common network:

```yaml
networks:
  app-network:
    driver: bridge
```

This allows services to communicate like:

```text
http://backend:3000
http://frontend:3000
http://analytics:4000
```

No need for external IPs — Docker handles service discovery internally.

---

## 🔀 Extending Caddy Routing

To expose a new service, you just add a new route in the Caddy configuration.

**Example: route `/analytics/*` to new service**

```caddyfile
handle_path /analytics/* {
    reverse_proxy analytics:4000
}
```

Now requests like:

```text
https://localhost:8443/analytics/stats
```

will be routed to the `analytics` container.

---

## ⚙️ Using Different Ports

Each service can run on its own internal port:

* `backend` → 3000
* `frontend` → 3000
* `analytics` → 4000
* any future service → custom port

Caddy acts as a **single entry point**, so users don’t need to know these ports.

---

## 🧩 Common Extension Examples

You can easily plug in:

* **Redis** (caching, sessions)
* **Worker service** (background jobs, queues)
* **File storage service**
* **Separate API microservice**
* **Monitoring tools** (Grafana, Prometheus)

---

## 🧠 Key Idea

The architecture follows a simple principle:

> **Caddy = gateway**
> **Docker = isolated services**
> **Network = shared communication layer**

This makes the system:

* modular
* scalable
* easy to maintain

---

### 📊 ELK Log Management

**ELK stack** (Elasticsearch, Logstash, Kibana) for centralized logging:

* **Elasticsearch** — stores and indexes logs
* **Logstash** — collects and processes logs
* **Kibana** — dashboards and visualization

Log retention and archiving policies are configured to manage storage and clean up old data automatically.

Access to all components is secured.

### 🚀 Startup Flow

To avoid race conditions and deadlocks during startup, we use a dedicated **init container**.

It:

* waits for ELK services to be ready
* sets up connections
* uploads templates, lifecycle policies, and dashboards

This ensures everything is fully initialized before the system starts handling logs.

