# Assignment 2 Smoke-Test Outputs

Server started with `npm run assign2` at `http://127.0.0.1:8081`.

## API responses

### `GET /api/health`

Status: `200 OK`  
Content-Type: `application/json; charset=utf-8`

```json
{"status":"ok"}
```

### `GET /api/books`

Status: `200 OK`  
Content-Type: `application/json; charset=utf-8`

```json
[{"id":1,"title":"The Left Hand of Darkness","author":"Ursula K. Le Guin","category":"Science Fiction","isbn":"9780441478125","available":true,"status":"Available"},{"id":2,"title":"The Hobbit","author":"J.R.R. Tolkien","category":"Fantasy","isbn":"9780547928227","available":true,"status":"Available"},{"id":3,"title":"Educated","author":"Tara Westover","category":"Memoir","isbn":"9780399590504","available":false,"status":"Checked out"},{"id":4,"title":"The Dispossessed","author":"Ursula K. Le Guin","category":"Science Fiction","isbn":"9780061054884","available":true,"status":"Available"}]
```

### `POST /api/books`

Status: `201 Created`  
Content-Type: `application/json; charset=utf-8`

```json
{"id":5,"title":"The Quiet Shelf","author":"API Smoke Test","category":"Testing","isbn":"9780000000000","available":true,"status":"Available"}
```

### `POST /api/books` with missing required fields

Status: `400 Bad Request`

```json
{"error":"Required fields: title, author, category, isbn."}
```

### `PUT /api/books/5`

Status: `200 OK`  
Content-Type: `application/json; charset=utf-8`

```json
{"id":5,"title":"The Quiet Shelf, Revised","author":"API Smoke Test","category":"Testing","isbn":"9780000000000","available":false,"status":"Checked out"}
```

### `DELETE /api/books/5`

Status: `204 No Content`  
Response body: (empty)

### `PUT /api/books/999`

Status: `404 Not Found`

```json
{"error":"Book with ID '999' not found."}
```

### `DELETE /api/books/999`

Status: `404 Not Found`

```json
{"error":"Book with ID '999' not found."}
```

## Static UI responses

### `GET /`

Status: `200 OK`  
Content-Type: `text/html; charset=UTF-8`  
Title: `<title>Reading Room | Library Management</title>`  
Response body size: `7109` bytes

### `GET /styles.css`

Status: `200 OK`  
Content-Type: `text/css; charset=UTF-8`  
Response body size: `16781` bytes

### `GET /app.js`

Status: `200 OK`  
Content-Type: `application/javascript; charset=UTF-8`  
Response body size: `9675` bytes

## Browser interaction output

```text
Browser add, search/filter, edit, confirmed delete, and mobile layout passed.
remainingCards: 4
layout: {"viewport":390,"content":375}
```

All 11 API and static-file smoke tests passed. The browser CRUD workflow also passed.
