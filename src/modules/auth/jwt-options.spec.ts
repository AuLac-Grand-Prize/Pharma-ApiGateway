import { buildJwtOptions } from "./jwt-options";

/**
 * Snapshot and restore the env vars these tests mutate so they stay hermetic
 * and never leak state (e.g. NODE_ENV=production) into the rest of the suite.
 */
const TOUCHED = [
  "NODE_ENV",
  "JWT_SECRET",
  "JWT_PRIVATE_KEY_PATH",
  "JWT_PUBLIC_KEY_PATH",
] as const;

describe("buildJwtOptions", () => {
  let saved: Record<string, string | undefined>;

  beforeEach(() => {
    saved = {};
    for (const key of TOUCHED) saved[key] = process.env[key];
  });

  afterEach(() => {
    for (const key of TOUCHED) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  });

  it("throws in production when no RS256 keys and no JWT_SECRET (fail closed)", () => {
    process.env.NODE_ENV = "production";
    delete process.env.JWT_SECRET;
    delete process.env.JWT_PRIVATE_KEY_PATH;
    delete process.env.JWT_PUBLIC_KEY_PATH;
    expect(() => buildJwtOptions()).toThrow(/JWT misconfiguration/);
  });

  it("does NOT throw in production when JWT_SECRET is set", () => {
    process.env.NODE_ENV = "production";
    process.env.JWT_SECRET = "a-real-production-secret";
    delete process.env.JWT_PRIVATE_KEY_PATH;
    delete process.env.JWT_PUBLIC_KEY_PATH;
    const opts = buildJwtOptions() as unknown as { secret: string };
    expect(opts.secret).toBe("a-real-production-secret");
  });

  it("falls back to a clearly-named dev default outside production (suite keeps running)", () => {
    process.env.NODE_ENV = "test";
    delete process.env.JWT_SECRET;
    delete process.env.JWT_PRIVATE_KEY_PATH;
    delete process.env.JWT_PUBLIC_KEY_PATH;
    const opts = buildJwtOptions() as unknown as { secret: string };
    expect(opts.secret).toBe("dev-only-insecure-jwt-secret");
  });
});
