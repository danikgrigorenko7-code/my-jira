# my-jira

my-jira is a simplified task tracker in the style of Jira. It is built as a set of Docker services: a React frontend, an Express backend, an Elasticsearch-backed search service, PostgreSQL, and Nginx.

## Stack

- Frontend: React 18.3, TypeScript 5.5, Vite 5.4, Nginx 1.27
- Backend: Node.js 20, Express 4.19, JavaScript, pg 8.11, jsonwebtoken 9, bcryptjs 2.4
- Search: Node.js 20, Express 4.19, JavaScript, @elastic/elasticsearch 8.13
- Database: PostgreSQL 16
- Search engine: Elasticsearch 8.13
- Authentication: httpOnly cookie with JWT

## Services

| Service | Port | Responsibility |
| --- | --- | --- |
| frontend | 80 on the host | Serves the built React application and proxies /api/ requests |
| backend | 3000 inside the Docker network | Authentication, projects, issues, workflow transitions, and history |
| search | 3001 inside the Docker network | Indexing issues and full-text search through Elasticsearch |
| postgres | 5432 inside the Docker network | Primary data store |
| elasticsearch | 9200 inside the Docker network | Search index storage |

Only the frontend is published on the host. The backend and search services are exposed only to other containers and are reached through Nginx at /api/ and /api/search.

## Getting started

Create the environment file:

```
cp .env.example .env
```

Build and start all services in the background:

```
docker compose up --build -d
```

Check that the containers are running. PostgreSQL and Elasticsearch report healthy when their health checks pass:

```
docker compose ps
```

The frontend is available at http://localhost/.

## Health checks

Check the backend through Nginx:

```
curl http://localhost/api/health
```

Check the search service from inside its container:

```
docker compose exec search wget -qO- http://localhost:3001/health
```

## Authentication

Authentication uses a JSON Web Token stored in an httpOnly cookie named token. The cookie uses SameSite=Lax and has a lifetime of 24 hours. Frontend code does not read the token; the browser sends it automatically through Nginx with credentials included.

Registration is open. Without signing in, a user can access only the /login and /register pages. The public API endpoints are /api/health, /api/auth/register, /api/auth/login, and /api/auth/logout. All other API endpoints and application pages require a valid token.

## API reference

| Method | Path | Description |
| --- | --- | --- |
| GET | /api/health | Backend health check |
| POST | /api/auth/register | Register a user and set the authentication cookie |
| POST | /api/auth/login | Log in and set the authentication cookie |
| POST | /api/auth/logout | Clear the authentication cookie |
| GET | /api/auth/me | Return the current user |
| GET | /api/projects | List all projects |
| POST | /api/projects | Create a project |
| POST | /api/issues | Create an issue |
| GET | /api/issues | List issues with optional project, status, limit, and offset filters |
| GET | /api/issues/:id | Return an issue with its recent history |
| PATCH | /api/issues/:id | Update issue fields and apply workflow transitions |
| GET | /api/issues/:id/history | Return paginated issue history |
| GET | /api/search | Search issues with q, status, limit, and offset parameters |

## Usage examples

Register a user and store the authentication cookie. The expected result is HTTP 201 with a user object and a Set-Cookie header.

```
curl -i -c /tmp/cookies.txt -X POST http://localhost/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"a@b.com","password":"secret1"}'
```

Log in with the same credentials. The expected result is HTTP 200 with a user object and a refreshed cookie.

```
curl -i -b /tmp/cookies.txt -c /tmp/cookies.txt -X POST http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"a@b.com","password":"secret1"}'
```

Create a project. The expected result is HTTP 201 and a project object. Copy its id for the next commands.

```
curl -i -b /tmp/cookies.txt -X POST http://localhost/api/projects \
  -H "Content-Type: application/json" \
  -d '{"key":"PROJ","name":"First project"}'
```

Create an issue in the project. Replace PROJECT_ID with the id returned by the project request. The expected result is HTTP 201 and an issue object with status todo.

```
curl -i -b /tmp/cookies.txt -X POST http://localhost/api/issues \
  -H "Content-Type: application/json" \
  -d '{"project_id":"PROJECT_ID","title":"First issue","priority":"high","assignee":"a@b.com"}'
```

List the issues in the project. The expected result is HTTP 200 with an items array and a total value.

```
curl -i -b /tmp/cookies.txt "http://localhost/api/issues?project_id=PROJECT_ID"
```

Get the issue card. Replace ISSUE_ID with the id returned by the issue request. The expected result is HTTP 200 with the issue fields and a history array.

```
curl -i -b /tmp/cookies.txt http://localhost/api/issues/ISSUE_ID
```

Move the issue from todo to in_progress. The expected result is HTTP 200 with the updated status.

```
curl -i -b /tmp/cookies.txt -X PATCH http://localhost/api/issues/ISSUE_ID \
  -H "Content-Type: application/json" \
  -d '{"status":"in_progress"}'
```

Read the issue history. The expected result is HTTP 200 with created and status entries.

```
curl -i -b /tmp/cookies.txt http://localhost/api/issues/ISSUE_ID/history
```

Search for the issue by title. The expected result is HTTP 200 with the issue in the items array.

```
curl -i -b /tmp/cookies.txt "http://localhost/api/search?q=First"
```

Search with a status filter. The expected result is HTTP 200. The issue is returned for status todo only before the status change and for status in_progress after it.

```
curl -i -b /tmp/cookies.txt "http://localhost/api/search?q=First&status=in_progress"
```

Log out. The expected result is HTTP 204 and a cleared cookie. A follow-up request to /api/auth/me returns HTTP 401.

```
curl -i -b /tmp/cookies.txt -c /tmp/cookies.txt -X POST http://localhost/api/auth/logout
```

## Known limitations

- Search does not reindex existing issues when the search service starts.
- If the search service is unavailable, new issues are not added to the search index. The issue is still saved in PostgreSQL.
- Allowed status transitions are hardcoded in the frontend. If workflow_transitions changes in the database, the frontend must be updated.
- Nginx resolves the search hostname when it starts. After recreating the search container with docker compose up --build search, restart the frontend to avoid a temporary 502 response.
- There are no roles or permissions. Any authenticated user can create projects and issues and change issue status.
- Projects and issues cannot be deleted.
- Issues do not support comments.
- Projects are not paginated. GET /api/projects returns all projects.

## Development notes

- Database migrations run automatically when the backend starts through node src/migrate.js in the Dockerfile CMD.
- When dependencies change, update the lock files with npm install --package-lock-only in the corresponding backend, frontend, or search directory.
- The frontend is built inside Docker. Running Vite locally without Docker is not supported because Nginx proxies /api/ to the backend.

## Repository layout

```
my-jira/
  backend/
    src/
      middleware/
      migrations/
      routes/
  frontend/
    src/
      api/
      auth/
      components/
      pages/
    nginx.conf
  search/
    src/
      middleware/
      routes/
  docker-compose.yml
  .env.example
  README.md
```
