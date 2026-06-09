import { Test } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { ZALO_VERIFIER } from "../src/modules/auth/zalo.verifier";
import { AiProxyService } from "../src/modules/ai-proxy/ai-proxy.service";

describe("Auth & RBAC (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] })
      // Avoid the real Zalo Graph API; deterministic patient login.
      .overrideProvider(ZALO_VERIFIER)
      .useValue({ verify: async (t: string) => (t === "patient-ok" ? { id: "p1" } : null) })
      // Avoid network calls to the AI engines; assert the handler is reached.
      .overrideProvider(AiProxyService)
      .useValue({ forward: async () => ({ ok: true }) })
      .compile();

    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.setGlobalPrefix("v1");
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("logs in a pharmacist with valid seed credentials", async () => {
    const res = await request(app.getHttpServer())
      .post("/v1/auth/login")
      .send({ username: "ds.truong", password: "duoctruong@123" });
    expect(res.status).toBe(201);
    expect(typeof res.body.accessToken).toBe("string");
  });

  it("rejects login with a wrong password (401)", async () => {
    const res = await request(app.getHttpServer())
      .post("/v1/auth/login")
      .send({ username: "ds.truong", password: "wrong" });
    expect(res.status).toBe(401);
  });

  it("rejects a malformed login body (400)", async () => {
    const res = await request(app.getHttpServer())
      .post("/v1/auth/login")
      .send({ username: "ds.truong" });
    expect(res.status).toBe(400);
  });

  it("blocks a protected clinical route without a token (401)", async () => {
    const res = await request(app.getHttpServer()).post("/v1/clinical/forecast").send({});
    expect(res.status).toBe(401);
  });

  it("forbids a patient from a pharmacist-only route (403)", async () => {
    const exch = await request(app.getHttpServer())
      .post("/v1/auth/zalo/exchange")
      .send({ zaloAccessToken: "patient-ok" });
    expect(exch.status).toBe(201);

    const res = await request(app.getHttpServer())
      .post("/v1/clinical/forecast")
      .set("Authorization", `Bearer ${exch.body.accessToken}`)
      .send({});
    expect(res.status).toBe(403);
  });

  it("allows an authorized pharmacist to reach the proxy handler", async () => {
    const login = await request(app.getHttpServer())
      .post("/v1/auth/login")
      .send({ username: "ds.truong", password: "duoctruong@123" });

    const res = await request(app.getHttpServer())
      .post("/v1/clinical/forecast")
      .set("Authorization", `Bearer ${login.body.accessToken}`)
      .send({ pharmacy_id: "x", sku_ids: [] });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ ok: true });
  });

  it("forbids a patient from a default-deny stub route (403)", async () => {
    const exch = await request(app.getHttpServer())
      .post("/v1/auth/zalo/exchange")
      .send({ zaloAccessToken: "patient-ok" });
    expect(exch.status).toBe(201);

    const res = await request(app.getHttpServer())
      .post("/v1/moh/reports/controlled-drugs")
      .set("Authorization", `Bearer ${exch.body.accessToken}`)
      .send({});
    expect(res.status).toBe(403);
  });

  it("rejects an expired token (401)", async () => {
    // Sign with the app's own JwtService so the secret/issuer/algorithm match;
    // a negative TTL makes the token already-expired at verification time.
    const jwt = app.get(JwtService);
    const expired = await jwt.signAsync(
      { sub: "ds.truong", role: "DS_TRUONG" },
      { expiresIn: "-1s" },
    );

    const res = await request(app.getHttpServer())
      .post("/v1/clinical/forecast")
      .set("Authorization", `Bearer ${expired}`)
      .send({});
    expect(res.status).toBe(401);
  });
});
