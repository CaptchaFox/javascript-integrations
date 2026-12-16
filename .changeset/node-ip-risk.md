---
'@captchafox/node': minor
---

feat: add `checkIpRisk` for the IP Risk Intelligence API and type the `insights` of verify responses

`checkIpRisk(apiKey, ip)` calls `POST /v1/intelligence/ip-risk/check` and rejects with an `IntelligenceApiError` (HTTP `status` and error `code`) when the API refuses the request. `VerifyResponse` now types `insights` and the known `error-codes`.
