import { JwtService } from "@nestjs/jwt";
import { UnauthorizedException } from "@nestjs/common";
import { AuthService } from "./auth.service";
import type { CredentialProvider } from "./credential.provider";
import type { ZaloVerifier } from "./zalo.verifier";

describe("AuthService", () => {
  const issuer = "pharmlink-ai";
  const jwt = new JwtService({ secret: "test-secret", signOptions: { issuer, expiresIn: "15m" } });

  const credentials: CredentialProvider = {
    verify: async (u, p) =>
      u === "ds.truong" && p === "good" ? { username: "ds.truong", role: "DS_TRUONG" } : null,
  };
  const zalo: ZaloVerifier = {
    verify: async (t) => (t === "valid" ? { id: "999" } : null),
  };
  const svc = new AuthService(jwt, credentials, zalo);

  it("issues a JWT with correct sub/role for valid credentials", async () => {
    const { accessToken } = await svc.loginPharmacist("ds.truong", "good");
    const payload = await jwt.verifyAsync(accessToken, { issuer });
    expect(payload.sub).toBe("ds.truong");
    expect(payload.role).toBe("DS_TRUONG");
  });

  it("rejects a wrong password", async () => {
    await expect(svc.loginPharmacist("ds.truong", "bad")).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it("rejects an unknown user", async () => {
    await expect(svc.loginPharmacist("ghost", "good")).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it("exchanges a valid Zalo token for a BENH_NHAN JWT", async () => {
    const { accessToken } = await svc.exchangeZalo("valid");
    const payload = await jwt.verifyAsync(accessToken, { issuer });
    expect(payload.role).toBe("BENH_NHAN");
    expect(payload.sub).toBe("zalo:999");
  });

  it("rejects an invalid Zalo token", async () => {
    await expect(svc.exchangeZalo("nope")).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
