# Assignment 3 Live Test Output

Started with `npm run assign3` on port `8082`.

Startup output:

```text
Assignment 3 server listening at http://localhost:8082/ (port 8082)
```

## `GET /`

```text
HTTP 200 OK
Content-Type: text/plain; charset=utf-8
Cache-Control: no-store
X-Powered-By-Assignment: Assignment-3
X-Content-Type-Options: nosniff
```

Response body:

```text
Hello from Assignment 3!
```

## `GET /about`

```text
HTTP 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: no-store
X-Powered-By-Assignment: Assignment-3
X-Content-Type-Options: nosniff
```

Response body:

```html
<!doctype html><html lang="en"><head><meta charset="utf-8"><title>About Assignment 3</title></head><body><h1>About Assignment 3</h1><p>A Node.js HTTP server with custom response headers.</p></body></html>
```

## `GET /info`

```text
HTTP 200 OK
Content-Type: application/json; charset=utf-8
Cache-Control: no-store
X-Powered-By-Assignment: Assignment-3
X-Content-Type-Options: nosniff
```

Response body:

```json
{"server":{"name":"Assignment-3 Node.js HTTP Server","port":8082},"request":{"method":"GET","url":"/info","httpVersion":"1.1","host":"127.0.0.1:8082"}}
```

## `GET /missing`

```text
HTTP 404 Not Found
Content-Type: application/json; charset=utf-8
Cache-Control: no-store
X-Powered-By-Assignment: Assignment-3
X-Content-Type-Options: nosniff
```

Response body:

```json
{"error":"Not Found","path":"/missing"}
```

All four live route tests passed.
