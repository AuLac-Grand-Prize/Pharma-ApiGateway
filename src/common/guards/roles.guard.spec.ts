import { ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { RolesGuard } from "./roles.guard";

function ctxWithUser(user: unknown): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

function guardWith(allowed: string[] | undefined): RolesGuard {
  const reflector = { getAllAndOverride: () => allowed } as unknown as Reflector;
  return new RolesGuard(reflector);
}

describe("RolesGuard", () => {
  it("allows when no roles are required", () => {
    expect(guardWith(undefined).canActivate(ctxWithUser({ role: "BENH_NHAN" }))).toBe(true);
  });

  it("allows when the user role is permitted", () => {
    expect(guardWith(["DS_TRUONG"]).canActivate(ctxWithUser({ role: "DS_TRUONG" }))).toBe(true);
  });

  it("forbids when the user role is not permitted", () => {
    expect(() =>
      guardWith(["DS_TRUONG"]).canActivate(ctxWithUser({ role: "BENH_NHAN" })),
    ).toThrow(ForbiddenException);
  });
});
