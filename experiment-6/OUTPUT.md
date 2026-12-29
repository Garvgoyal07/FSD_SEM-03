# Experiment 6 Verification

## Syntax check

Command:

```powershell
node --check experiment-6\server.js
```

Result: exit code `0` with no syntax errors.

## Server startup

Command:

```powershell
$env:PORT = '8085'
npm run exp6
```

Observed output:

```text
> nodejs-experiments@1.0.0 exp6
> node experiment-6/server.js

Experiment 6 server listening at http://localhost:8085
```

## Live HTTP smoke tests

The following responses were captured from the running server:

```text
GET / -> 200
X-Experiment: express-middleware
<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Experiment 6: Express Middleware</title></head><body><h1>Experiment 6: Express Middleware</h1><p>This server adds request metadata and parses JSON with Express middleware.</p><ul><li><a href="/api/status">GET /api/status</a> - show request metadata</li><li>POST /api/echo - return a JSON request body</li></ul></body></html>

GET /api/status -> 200
{"message":"Middleware is active.","method":"GET","requestTime":"2026-12-29T05:24:25.024Z"}

POST /api/echo
Content-Type: application/json
Request body: {"experiment":"6","middleware":"json"}
Response: {"received":{"experiment":"6","middleware":"json"}}

GET /unknown -> 404
HTTP/1.1 404 Not Found
X-Powered-By: Express
X-Experiment: express-middleware
Content-Type: application/json; charset=utf-8
Content-Length: 28
ETag: W/"1c-r6b2PxlbEOTzYa8p3mfa4t986IA"
Date: Tue, 29 Dec 2026 05:24:30 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Route not found."}
```

## Ignore-rule check

The existing `.gitignore` contains rules for `node_modules/`, `.env`, and local environment files. Experiment 6 creates no temporary or secret files.

Observed check output:

```text
PASS: .gitignore excludes node_modules/
PASS: .gitignore excludes .env
PASS: .gitignore excludes local env files
Experiment 6 creates no temporary or secret files.
```
