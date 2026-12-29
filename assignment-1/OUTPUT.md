# Assignment 1 API Test Output

Server: `node assignment-1/server.js`  
Base URL: `http://127.0.0.1:8080`

## Successful requests

### `GET /`

Status: `200 OK`

Response body:

```json
{"message":"Welcome to the Product Management API.","endpoints":["GET /products","GET /products/category/:category","GET /products/:id","POST /products","PUT /products/:id","DELETE /products/:id"]}
```

### `GET /products`

Status: `200 OK`

Response body:

```json
[{"id":1,"name":"Wireless Mouse","category":"Electronics","price":24.99,"quantity":50},{"id":2,"name":"Desk Lamp","category":"Home","price":39.99,"quantity":20},{"id":3,"name":"Notebook","category":"Stationery","price":4.5,"quantity":100}]
```

### `GET /products/1`

Status: `200 OK`

Response body:

```json
{"id":1,"name":"Wireless Mouse","category":"Electronics","price":24.99,"quantity":50}
```

### `GET /products/category/Electronics`

Status: `200 OK`

Response body:

```json
[{"id":1,"name":"Wireless Mouse","category":"Electronics","price":24.99,"quantity":50}]
```

### `POST /products`

Request body:

```json
{"name":"Test Product","category":"Test","price":12.5,"quantity":7}
```

Status: `201 Created`

Response body:

```json
{"id":4,"name":"Test Product","category":"Test","price":12.5,"quantity":7}
```

### `PUT /products/1`

Request body:

```json
{"name":"Updated Wireless Mouse","price":26.99,"quantity":45}
```

Status: `200 OK`

Response body:

```json
{"id":1,"name":"Updated Wireless Mouse","category":"Electronics","price":26.99,"quantity":45}
```

### `DELETE /products/1`

Status: `204 No Content`  
Response body: (empty)

## Not-found requests

### `GET /products/category/NotFound`

Status: `404 Not Found`

Response body:

```json
{"error":"No products found in category 'NotFound'."}
```

### `GET /products/999`

Status: `404 Not Found`

Response body:

```json
{"error":"Product with ID '999' not found."}
```

### `PUT /products/999`

Request body:

```json
{"name":"Missing","category":"Test","price":1,"quantity":1}
```

Status: `404 Not Found`

Response body:

```json
{"error":"Product with ID '999' not found."}
```

### `DELETE /products/999`

Status: `404 Not Found`

Response body:

```json
{"error":"Product with ID '999' not found."}
```

All 11 live HTTP requests passed.
