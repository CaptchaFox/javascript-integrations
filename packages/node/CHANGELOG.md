# @captchafox/node

## 1.6.0

### Minor Changes

- 59dd042: feat: add `checkIpRisk` for the IP Risk Intelligence API and type the `insights` of verify responses

  `checkIpRisk(apiKey, ip)` calls `POST /v1/intelligence/ip-risk/check` and rejects with an `IntelligenceApiError` (HTTP `status` and error `code`) when the API refuses the request. `VerifyResponse` now types `insights` and the known `error-codes`.

## 1.5.2

### Patch Changes

- 7a78a1a: chore: update build tooling and document all supported props, events and options

## 1.5.1

### Patch Changes

- a442e57: fix: add missing types

## 1.5.0

### Minor Changes

- 4e29c7f: feat: add telemetry

## 1.4.0

### Minor Changes

- 2a3ab7e: feat: add retry on server failures

## 1.3.0

### Minor Changes

- 7c84082: feat: add more debug info on json parse error

## 1.2.0

### Minor Changes

- f68457c: feat: add new parameter to verify api

## 1.1.1

### Patch Changes

- ea35262: chore: sign package

## 1.1.0

### Minor Changes

- 15fca22: improve type exports

## 1.0.1

### Patch Changes

- 98e0b0e: Add node exports map to package.json

## 1.0.0

### Major Changes

- 42bc2eb: Initial release of the CaptchaFox JavaScript integrations.
