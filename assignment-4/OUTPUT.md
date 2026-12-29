# Assignment 4 Live Smoke-Test Output

Started with `npm run assign4` on port `8083`.

Startup output:

```text
Assignment 4 GraphQL API listening at http://localhost:8083/graphql (port 8083)
```

## `GET /`

Status: `200 OK`  
Content-Type: `application/json; charset=utf-8`

Response body:

```json
{"message":"Railway Ticket Booking GraphQL API","graphql":"http://localhost:8083/graphql","graphiql":true}
```

## `GET /graphql` (GraphiQL)

Status: `200 OK`  
Content-Type: `text/html; charset=utf-8`  
GraphiQL page detected: `true`  
Response body size: `927959` bytes

## `searchTrains`

Request:

```graphql
query { searchTrains(source: "bEnGaLuRu", destination: "NEW DELHI") { id trainNumber name availableSeats } }
```

Status: `200 OK`

Response body:

```json
{"data":{"searchTrains":[{"id":"T101","trainNumber":"12627","name":"Karnataka Express","availableSeats":2}]}}
```

## `bookingByPNR`

Request:

```graphql
query { bookingByPNR(pnr: "PNR2001") { pnr seatClass status train { id name source destination availableSeats } passenger { id name age bookings { pnr seatClass status } } } }
```

Status: `200 OK`

Response body:

```json
{"data":{"bookingByPNR":{"pnr":"PNR2001","seatClass":"AC_3","status":"CONFIRMED","train":{"id":"T101","name":"Karnataka Express","source":"Bengaluru","destination":"New Delhi","availableSeats":2},"passenger":{"id":"P101","name":"Asha Rao","age":28,"bookings":[{"pnr":"PNR2001","seatClass":"AC_3","status":"CONFIRMED"}]}}}}
```

## `bookTicket`

Request variables:

```json
{"input":{"trainId":"T101","passengerId":"P103","seatClass":"AC_3"}}
```

Status: `200 OK`

Response body:

```json
{"data":{"bookTicket":{"pnr":"PNR3001","seatClass":"AC_3","status":"CONFIRMED","train":{"id":"T101","name":"Karnataka Express","availableSeats":1},"passenger":{"id":"P103","name":"Maya Singh","age":24,"bookings":[{"pnr":"PNR3001"}]}}}}
```

## Sold-out booking error

Status: `200 OK`

Response body:

```json
{"errors":[{"message":"Train 'Karnataka Express' (T103) is sold out.","locations":[{"line":1,"column":12}],"path":["bookTicket"]}],"data":{"bookTicket":null}}
```

## Invalid train error

Status: `200 OK`

Response body:

```json
{"errors":[{"message":"Train with ID 'T404' was not found.","locations":[{"line":1,"column":12}],"path":["bookTicket"]}],"data":{"bookTicket":null}}
```

## Missing booking error

Status: `200 OK`

Response body:

```json
{"errors":[{"message":"Booking with PNR 'PNR4040' was not found.","locations":[{"line":1,"column":9}],"path":["bookingByPNR"]}],"data":{"bookingByPNR":null}}
```

## `cancelTicket`

Status: `200 OK`

Response body:

```json
{"data":{"cancelTicket":{"pnr":"PNR3001","status":"CANCELLED","train":{"id":"T101","availableSeats":2},"passenger":{"id":"P103","name":"Maya Singh"}}}}
```

## Already-cancelled error

Status: `200 OK`

Response body:

```json
{"errors":[{"message":"Booking with PNR 'PNR3001' is already cancelled.","locations":[{"line":1,"column":12}],"path":["cancelTicket"]}],"data":{"cancelTicket":null}}
```

## Missing cancellation error

Status: `200 OK`

Response body:

```json
{"errors":[{"message":"Booking with PNR 'PNR4040' was not found.","locations":[{"line":1,"column":12}],"path":["cancelTicket"]}],"data":{"cancelTicket":null}}
```

All 11 GraphQL, root-info, GraphiQL, and error-case smoke tests passed.
