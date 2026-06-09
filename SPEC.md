# Phase: API Gateway — Authentication, Authorization & Validation — Specification

**Created:** 2026-06-09
**Ambiguity score:** 0.12 (gate: ≤ 0.20)
**Requirements:** 6 locked

## Goal

Replace the API Gateway's stubbed authentication with real, non-forgeable JWT auth: verify pharmacist credentials and Zalo access tokens before issuing role-scoped JWTs, enforce `JwtGuard` + `RolesGuard` on all protected routes, and validate every request body with `class-validator` DTOs — without requiring any external service to run the test suite.

## Background

Grounded in the current code of `Pharma-ApiGateway`:

- `src/modules/auth/auth.module.ts` registers `JwtModule.register({})` — **no signing secret or key configured**, so issued tokens are effectively unprotected and `JwtService.verifyAsync` has no key material to validate against.
- `src/modules/auth/auth.service.ts::loginPharmacist()` **ignores the password** and returns a token with role `DS_TRUONG` for any username (`// TODO: verify credentials against pharmacy DB`).
- `src/modules/auth/auth.service.ts::exchangeZalo()` **ignores the Zalo token** and returns a `patient-stub` / `BENH_NHAN` token (`// TODO: verify with Zalo OAuth`).
- `src/common/guards/jwt.guard.ts` and `src/common/guards/roles.guard.ts` exist and are correct, but are **applied to no routes**. `src/modules/ai-proxy/ai-proxy.controller.ts` (`/v1/clinical/*`) is therefore **fully open** to unauthenticated callers.
- Controllers use `@Body() body: unknown` or inline literal types — **no DTOs exist**. `main.ts` already installs a global `ValidationPipe({ whitelist: true, transform: true })`, but there is nothing typed for it to validate.
- `src/config/configuration.ts` declares RS256 key paths (`JWT_PUBLIC_KEY_PATH`/`JWT_PRIVATE_KEY_PATH`), `JWT_ISSUER`, TTLs, and per-role rate limits — **none are wired into the JWT module**.

The primary deliverable that does NOT exist yet: a Gateway that rejects forged/missing tokens and bad credentials, scopes access by role, and validates input shapes — all unit/e2e testable offline.

## Requirements

1. **Signed & verifiable JWT configuration**: The JWT module signs and verifies with real key material and checks issuer + expiry.
   - Current: `JwtModule.register({})` — no secret/key; tokens are not cryptographically protected.
   - Target: `JwtModule` is configured async from `ConfigService` to sign access tokens with a configured secret/key (RS256 using the configured key paths when present, otherwise HS256 from a `JWT_SECRET`), embedding `iss` (issuer) and an `exp` derived from `JWT_TTL_ACCESS`. Verification enforces issuer + expiry.
   - Acceptance: A token signed by the service verifies successfully; a token signed with a different secret/key is rejected with 401; an expired token is rejected with 401.

2. **Pharmacist credential verification**: Login authenticates real credentials instead of accepting anything.
   - Current: `loginPharmacist()` ignores the password and always returns role `DS_TRUONG`.
   - Target: Login verifies `username` + `password` against an injectable `CredentialProvider` (seed/in-memory store with bcrypt-hashed passwords now, DB-ready interface for later). Only on success is a JWT minted with the user's real `sub` and `role`.
   - Acceptance: Valid credentials → 200 + JWT whose payload `sub` matches the user and `role` matches the seeded role; wrong password → 401; unknown username → 401.

3. **Real Zalo token exchange**: The patient login exchanges a Zalo access token through a verifier, not a stub.
   - Current: `exchangeZalo()` ignores the token and returns a hard-coded `patient-stub` token.
   - Target: Exchange delegates to an injectable `ZaloVerifier` that validates the access token and returns the Zalo user id; the service then mints a JWT with `sub = zalo:<id>` and role `BENH_NHAN`. The verifier is injectable so tests mock it (real Zalo HTTP call is a thin adapter, no network needed in tests).
   - Acceptance: With a mocked verifier returning a valid user → 200 + JWT role `BENH_NHAN`; with a verifier that rejects the token → 401.

4. **Route protection via guards**: Protected routes require a valid token and the correct role.
   - Current: No guards are applied; `/v1/clinical/*` and all stub modules are open.
   - Target: `JwtGuard` is applied to all routes except explicitly public ones (`/v1/auth/*`, `/v1/health`) via a `@Public()` decorator; `RolesGuard` enforces `@Roles(...)` where set. Clinical proxy routes require pharmacist roles (`DS_TRUONG`, `DS_PHU`) and/or `BENH_NHAN` per route intent.
   - Acceptance: Calling a protected clinical route with no `Authorization` header → 401; with a valid token of the wrong role → 403; with a valid token of an allowed role → request reaches the handler (proxy invoked).

5. **Typed request DTOs + validation**: Auth (and clinical) request bodies are validated DTOs.
   - Current: `@Body() body: unknown` / inline types; no validation of presence or type.
   - Target: `LoginDto` (`username`, `password` — both non-empty strings) and `ZaloExchangeDto` (`zaloAccessToken` — non-empty string) defined with `class-validator`; controllers consume the DTOs. The existing global `ValidationPipe` enforces them.
   - Acceptance: A login request missing `password` (or with a non-string field) → 400 with a validation error; unknown extra properties are stripped (whitelist).

6. **Offline auth test coverage**: Auth + RBAC behavior is covered by tests that run without external services.
   - Current: Only `test/health.e2e-spec.ts` exists; zero auth/unit specs.
   - Target: Jest unit specs for `AuthService` (valid/invalid login, Zalo exchange) and guards (`JwtGuard`, `RolesGuard`), plus an e2e spec for the auth + RBAC HTTP behavior, all runnable via `pnpm test` / `pnpm test:e2e` with no Redis/DB/network.
   - Acceptance: `pnpm test` passes including new specs; the existing `/v1/health` e2e still passes; `pnpm typecheck` is clean.

## Boundaries

**In scope:**
- JWT signing/verification configuration (issuer + expiry).
- Pharmacist credential verification via an injectable `CredentialProvider` (seed store).
- Zalo exchange via an injectable `ZaloVerifier` (mockable; thin real adapter).
- Applying `JwtGuard` (global + `@Public()`) and `RolesGuard` to routes.
- `class-validator` DTOs for auth request bodies.
- Jest unit + e2e tests for the above.

**Out of scope:**
- External integrations — FHIR / MoH / VNeID / BHYT / distributors remain stubs — they get their own SPEC/phase (auth is the prerequisite security layer).
- Real pharmacy database — replaced by a `CredentialProvider` interface + seed store now; DB binding is a later phase.
- Refresh-token rotation and Redis-backed sessions — separate phase (only access tokens here).
- Per-role rate-limiting enforcement — config exists but wiring the token bucket is a separate phase.
- Live Zalo OAuth HTTP integration end-to-end — only the injectable verifier seam is built; the networked adapter is deferred (kept untested/offline).

## Constraints

- Must not break the existing `test/health.e2e-spec.ts`.
- The full test suite must run with **no external services** (no Redis, DB, or network) — providers/verifiers are mocked or seeded.
- JWT verification must check **issuer and expiry**, not just signature.
- Stay on NestJS 10 + existing module structure and dependencies already in `package.json` (add only `bcryptjs` if a hash lib is needed).
- Tokens must not be forgeable: a token signed with the wrong key/secret must fail verification.

## Acceptance Criteria

- [ ] A service-signed JWT verifies; a JWT signed with a different key/secret → 401; an expired JWT → 401.
- [ ] Valid pharmacist credentials → 200 + JWT with correct `sub` and `role`; wrong password or unknown user → 401.
- [ ] Zalo exchange with a mocked valid verifier → 200 + JWT role `BENH_NHAN`; invalid token → 401.
- [ ] Protected clinical route without `Authorization` → 401.
- [ ] Protected route with a valid token of the wrong role → 403; correct role → handler reached.
- [ ] Login body missing a required field → 400; unknown extra props are stripped.
- [ ] `pnpm test` and `pnpm test:e2e` pass (including new specs); `/v1/health` e2e still passes; `pnpm typecheck` is clean.

## Ambiguity Report

| Dimension          | Score | Min  | Status | Notes                                              |
|--------------------|-------|------|--------|----------------------------------------------------|
| Goal Clarity       | 0.92  | 0.75 | ✓      | Concrete: real auth + RBAC + DTOs, offline-testable |
| Boundary Clarity   | 0.95  | 0.70 | ✓      | Explicit out-of-scope (integrations, refresh, DB)  |
| Constraint Clarity | 0.85  | 0.65 | ✓      | No external services in tests; issuer+expiry checks |
| Acceptance Criteria| 0.88  | 0.70 | ✓      | 7 pass/fail criteria                               |
| **Ambiguity**      | 0.12  | ≤0.20| ✓      |                                                    |

Status: ✓ = met minimum

## Interview Log

| Round | Perspective     | Question summary                          | Decision locked                                              |
|-------|-----------------|-------------------------------------------|--------------------------------------------------------------|
| 1     | Researcher      | What auth exists today?                   | Stub login (ignores password), `JwtModule.register({})`, guards unwired |
| 2     | Simplifier      | Minimum viable real auth?                 | Verify creds + Zalo via injectable providers; seed store, no real DB |
| 3     | Boundary Keeper | What's NOT in this phase?                 | External integrations, refresh tokens, rate-limit, live Zalo HTTP |
| 4     | Failure Analyst | What makes this insecure / a verifier reject? | Forgeable tokens, open clinical routes, unvalidated bodies → must 401/403/400 |

---

*Phase: gateway-auth*
*Spec created: 2026-06-09*
*Next step: implement real auth + RBAC + DTO validation per the acceptance criteria above (tests run offline).*
