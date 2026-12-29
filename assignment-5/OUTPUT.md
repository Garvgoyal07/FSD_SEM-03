# Assignment 5 Verification

## Environment result

MongoDB-backed route tests were **not run** in this environment:

```text
mongod_available=false
MONGODB_URI_configured=false
localhost_27017_reachable=false
```

No live database results are claimed. The five Assignment 5 JavaScript files passed `node --check`. Offline Mongoose model validation confirmed required fields, the minimum age of 18, unique email schema configuration, and the `enrollmentDate` default. These checks do not replace live database/API tests.

## Run the API when MongoDB is available

From the repository root in PowerShell:

```powershell
Copy-Item assignment-5\.env.example assignment-5\.env
npm run assign5
```

The `.env` file is ignored by Git. In another PowerShell window, run the following CRUD smoke test:

```powershell
$base = 'http://localhost:8084'
$email = "assignment5-smoke-$([guid]::NewGuid().ToString('N'))@example.com"
$body = @{
  name = 'Assignment Five Smoke Test'
  email = $email
  age = 20
  course = 'Computer Science'
} | ConvertTo-Json -Compress

$created = Invoke-RestMethod -Method Post -Uri "$base/students" -ContentType 'application/json' -Body $body
$id = $created._id
$created | ConvertTo-Json -Compress

Invoke-RestMethod -Method Get -Uri "$base/students"
Invoke-RestMethod -Method Get -Uri "$base/students?minAge=20"
Invoke-RestMethod -Method Get -Uri "$base/students/$id"

$updateBody = @{ course = 'Data Science'; age = 21 } | ConvertTo-Json -Compress
$updated = Invoke-RestMethod -Method Put -Uri "$base/students/$id" -ContentType 'application/json' -Body $updateBody
$updated | ConvertTo-Json -Compress
```

Expected successful statuses and shapes:

| Request | Expected result |
| --- | --- |
| `POST /students` | `201 Created`; JSON student with generated `_id`, the submitted fields, and `enrollmentDate` |
| `GET /students` | `200 OK`; JSON array of students |
| `GET /students?minAge=20` | `200 OK`; JSON array containing only students with age at least 20 |
| `GET /students/:id` | `200 OK`; JSON for the created student |
| `PUT /students/:id` | `200 OK`; JSON with `age: 21` and `course: "Data Science"` |
| `DELETE /students/:id` | `204 No Content`; empty response body |

## Error-case commands and expected responses

Run these in the same PowerShell session as the CRUD test, while `$created` is still in the database. `curl.exe -i` prints the HTTP status and JSON response:

```powershell
# Duplicate email (reuse $body from the CRUD test)
curl.exe -i -X POST "$base/students" -H "Content-Type: application/json" --data-binary "$body"

# Validation error: age must be at least 18
$underage = @{
  name = 'Underage Test'
  email = "underage-$([guid]::NewGuid().ToString('N'))@example.com"
  age = 17
  course = 'Computer Science'
} | ConvertTo-Json -Compress
curl.exe -i -X POST "$base/students" -H "Content-Type: application/json" --data-binary "$underage"

# Invalid and valid-but-missing IDs
$missingId = '000000000000000000000001'
curl.exe -i "$base/students/not-an-object-id"
curl.exe -i "$base/students/$missingId"
curl.exe -i -X PUT "$base/students/not-an-object-id" -H "Content-Type: application/json" --data-binary '{"course":"Data Science"}'
curl.exe -i -X PUT "$base/students/$missingId" -H "Content-Type: application/json" --data-binary '{"course":"Data Science"}'
curl.exe -i -X DELETE "$base/students/not-an-object-id"
curl.exe -i -X DELETE "$base/students/$missingId"

# Invalid minAge query
curl.exe -i "$base/students?minAge=abc"
```

Expected error responses:

| Case | Expected status | Expected JSON body |
| --- | --- | --- |
| Duplicate email | `400 Bad Request` | `{"error":"A student with this email already exists."}` |
| Age below 18 | `400 Bad Request` | `{"error":"Assignment5Student validation failed: age: Path \`age\` (17) is less than minimum allowed value (18)."}` |
| Invalid ID on GET, PUT, or DELETE | `400 Bad Request` | `{"error":"Invalid student ID."}` |
| Valid but missing ID on GET, PUT, or DELETE | `404 Not Found` | `{"error":"Student not found."}` |
| Non-numeric `minAge` | `400 Bad Request` | `{"error":"minAge must be a non-negative number."}` |

To verify duplicate-email validation during update, create a second student with a different email and attempt to update it with the first student's email:

```powershell
$otherEmail = "assignment5-other-$([guid]::NewGuid().ToString('N'))@example.com"
$otherBody = @{
  name = 'Assignment Five Second Smoke Test'
  email = $otherEmail
  age = 22
  course = 'Computer Science'
} | ConvertTo-Json -Compress
$other = Invoke-RestMethod -Method Post -Uri "$base/students" -ContentType 'application/json' -Body $otherBody
$duplicateEmail = @{ email = $email } | ConvertTo-Json -Compress
curl.exe -i -X PUT "$base/students/$($other._id)" -H "Content-Type: application/json" --data-binary "$duplicateEmail"
```

Expected result: `400 Bad Request` with `{"error":"A student with this email already exists."}`.

Clean up the two successful test records:

```powershell
(Invoke-WebRequest -Method Delete -Uri "$base/students/$($other._id)").StatusCode
(Invoke-WebRequest -Method Delete -Uri "$base/students/$id").StatusCode
```
