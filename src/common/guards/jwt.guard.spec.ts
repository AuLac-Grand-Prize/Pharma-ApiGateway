import { ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { JwtGuard } from "./jwt.guard";

const issuer = "pharmlink-ai";
const jwt = new JwtService({ secret: "guard-secret", signOptions: { issuer, expiresIn: "15m" } });
const config = { get: () => issuer } as unknown as ConfigService;

function ctxFor(req: Record<string, unknown>): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

function guardWith(isPublic: boolean): JwtGuard {
  const reflector = { getAllAndOverride: () => isPublic } as unknown as Reflector;
  return new JwtGuard(jwt, reflector, config);
}

describe("JwtGuard", () => {
  it("allows public routes without a token", async () => {
    await expect(guardWith(true).canActivate(ctxFor({ headers: {} }))).resolves.toBe(true);
  });

  it("rejects when the Authorization header is missing", async () => {
    await expect(guardWith(false).canActivate(ctxFor({ headers: {} }))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it("accepts a valid token and attaches the user payload", async () => {
    const token = await jwt.signAsync({ sub: "u", role: "DS_TRUONG" });
    const req: Record<string, unknown> = { headers: { authorization: `Bearer ${token}` } };
    await expect(guardWith(false).canActivate(ctxFor(req))).resolves.toBe(true);
    expect((req.user as { role: string }).role).toBe("DS_TRUONG");
  });

  it("rejects a token signed with a different secret (forgery)", async () => {
    const forged = new JwtService({ secret: "attacker", signOptions: { issuer } });
    const token = await forged.signAsync({ sub: "u", role: "BYT" });
    await expect(
      guardWith(false).canActivate(ctxFor({ headers: { authorization: `Bearer ${token}` } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
