# Pharma API Gateway — Lớp Ecosystem của PharmLink AI

> **Cổng tích hợp duy nhất** cho 4 engine AI + portal + Zalo Mini App + đối tác (Bộ Y tế, VNeID, BHYT, nhà phân phối, ngân hàng, bệnh viện).

---

## 1. Vai trò trong kiến trúc

```
┌──────── Bên ngoài ────────┐    ┌──── Bên trong ────┐
│ Portal (Next.js)          │    │ vietdrugai        │
│ Patient Zalo App          │───▶│ prescriptionvision│
│ Bệnh viện (HL7 FHIR)      │    │ pharmagpt-vn      │
│ Bộ Y tế (báo cáo)         │    │ demandforecast    │
│ VNeID (xác thực)          │    └───────────────────┘
│ BHYT (claim)              │
│ Phân phối (B2B)           │
│ Ngân hàng (fintech)       │
└───────────────────────────┘
            │
            ▼
   ┌─────────────────────┐
   │ pharma-api-gateway  │   ← AuthN/AuthZ, rate limit, audit, FHIR mapper
   └─────────────────────┘
```

Mọi request đi qua API Gateway → có **một điểm enforce** auth, rate limit, audit log, mã hóa.

## 2. Trách nhiệm

| Module | Trách nhiệm |
|--------|-------------|
| `auth/` | JWT, OAuth2 với Zalo, RBAC theo role (DS_TRUONG, DS_PHU, BENH_NHAN, BV, BYT) |
| `fhir/` | Mapper HL7 FHIR R4 — liên thông Bộ Y tế |
| `moh/` | Báo cáo Bộ Y tế (thuốc kiểm soát, kháng sinh, dịch tễ) |
| `vneid/` | Xác thực bệnh nhân qua VNeID khi mua thuốc kê đơn |
| `insurance/` | Claim BHYT tự động |
| `distributors/` | Marketplace B2B đặt hàng nhà phân phối |
| `ai-proxy/` | Proxy có cache/audit đến 4 AI services |
| `health/` | Liveness + readiness + dependency checks |

## 3. Stack công nghệ

| Layer | Tech |
|-------|------|
| Framework | NestJS 10 (modular, DI) |
| Language | TypeScript 5.x (strict) |
| API style | REST + OpenAPI 3.1 |
| Auth | Passport (JWT, OAuth2-Zalo) + RBAC guards |
| Validation | class-validator + Zod |
| HTTP | axios + axios-retry |
| Queue | BullMQ + Redis (báo cáo Bộ Y tế async) |
| Cache | Redis |
| Tests | Jest + Supertest (E2E) |
| Observability | OpenTelemetry → Tempo/Loki, Prometheus metrics |

## 4. Cấu trúc thư mục

```
pharma-api-gateway/
├── src/
│   ├── main.ts                       # Bootstrap NestJS
│   ├── app.module.ts                 # Root module
│   ├── config/
│   │   └── configuration.ts
│   ├── common/                       # Cross-cutting
│   │   ├── guards/                   # JwtGuard, RolesGuard
│   │   ├── interceptors/             # AuditLog, Timeout, Tracing
│   │   ├── filters/                  # GlobalExceptionFilter
│   │   └── decorators/               # @Roles, @CurrentUser
│   └── modules/
│       ├── auth/                     # OAuth2 (Zalo) + JWT issue/verify
│       ├── ai-proxy/                 # Forward to vietdrugai/prescription/gpt/forecast
│       ├── fhir/                     # FHIR R4 mapper
│       ├── moh/                      # Báo cáo Bộ Y tế
│       ├── vneid/                    # VNeID verify
│       ├── insurance/                # BHYT claim
│       ├── distributors/             # B2B marketplace
│       └── health/                   # /health, /ready
└── test/                             # Jest E2E
```

## 5. API ví dụ

### `POST /v1/clinical/check-interactions` (proxy → vietdrugai)
- Auth: JWT (role: DS_TRUONG | DS_PHU)
- Rate limit: 60 req/min/pharmacy
- Audit: log patient_id (hashed), drugs queried, timestamp.

### `POST /v1/patient/ask-pharmacist` (proxy → pharmagpt-vn)
- Auth: JWT (role: BENH_NHAN, lấy từ Zalo OAuth)
- Rate limit: 30 req/min/user
- PII redaction áp dụng trước khi forward.

### `POST /v1/moh/reports/controlled-drugs`
- Auth: JWT + signed checksum.
- Async: enqueue → BullMQ → worker upload tới hệ thống Bộ Y tế.

### `POST /v1/vneid/verify`
- Body: `{ vneIdToken, patientId }`
- Output: `{ verified: true, fullName, dob }` (ẩn danh hóa partial cho dược sĩ).

## 6. Chuẩn dữ liệu HL7 FHIR R4

API Gateway chuyển đổi giữa schema nội bộ ↔ HL7 FHIR R4 cho liên thông quốc gia:
- `Patient` (FHIR) ↔ internal Patient
- `MedicationRequest` ↔ Prescription
- `MedicationStatement` ↔ MedicationHistory
- `Observation` ↔ HealthMetric (huyết áp, đường huyết)

```ts
// fhir/mappers/medication-request.mapper.ts
toFHIR(prescription: Prescription): MedicationRequest;
fromFHIR(req: MedicationRequest): Prescription;
```

## 7. Khởi chạy

### Yêu cầu
- Node.js 20+
- pnpm 9+
- Redis chạy local (hoặc dùng `docker compose up -d redis`)
- Các AI services chạy ở localhost:8001-8004 (hoặc cấu hình URL trong `.env`)

### Setup
```bash
cp .env.example .env
pnpm install
pnpm dev               # http://localhost:8080, OpenAPI tại /docs
```

### Test
```bash
pnpm test              # unit
pnpm test:e2e          # supertest
pnpm lint
pnpm typecheck
```

## 8. Bảo mật

- **mTLS** giữa Gateway ↔ AI services (cert tự ký nội bộ).
- **JWT signed RS256** với key rotation hàng tháng.
- **Audit log immutable** (append-only, signed) — log mỗi request vào dữ liệu bệnh nhân.
- **Rate limiting** theo role + IP.
- **Input sanitization** — class-validator + custom Vietnamese-aware sanitizer.
- **Secrets** từ Vault (HashiCorp Vault tại data center FPT).

## 9. Observability

- **OpenTelemetry traces** → Grafana Tempo.
- **Structured logs** (pino) → Loki.
- **Prometheus metrics** tại `/metrics` (request rate, latency p50/p95/p99, error rate per route).
- **Healthcheck** kiểm 4 AI engines + Postgres + Redis.

## 10. Roadmap

- **v0.1**: Auth + ai-proxy + health + audit log.
- **v0.2**: FHIR mapper + MoH reports + VNeID.
- **v0.3**: Insurance claim + distributors marketplace.
- **v1.0**: AI as a Service (mở API ra ngoài cho bệnh viện/startup).
