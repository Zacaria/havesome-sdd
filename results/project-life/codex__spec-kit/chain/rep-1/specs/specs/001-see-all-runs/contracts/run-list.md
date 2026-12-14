# Run list contract

`GET /api/runs` relays `GET http://localhost:8000/v1/runs`. A successful response contains a JSON object with a `runs` array. The array may be empty. Runner or network failures produce a 502 response with a JSON error.
