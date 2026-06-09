import type { JwtModuleOptions } from "@nestjs/jwt";
import { existsSync, readFileSync } from "node:fs";

/**
 * Builds JWT signing/verification options from the environment.
 *
 * - If both RS256 key paths are configured AND present on disk, use RS256
 *   (asymmetric: sign with the private key, verify with the public key).
 * - Otherwise fall back to HS256 with a shared secret (`JWT_SECRET`).
 *
 * In both modes the issuer is embedded on sign and enforced on verify, and
 * access tokens expire after `JWT_TTL_ACCESS`. Tokens signed with a different
 * key/secret therefore fail verification (no forgery).
 */
export function buildJwtOptions(): JwtModuleOptions {
  const issuer = process.env.JWT_ISSUER ?? "pharmlink-ai";
  const expiresIn = process.env.JWT_TTL_ACCESS ?? "15m";
  const privPath = process.env.JWT_PRIVATE_KEY_PATH;
  const pubPath = process.env.JWT_PUBLIC_KEY_PATH;

  if (privPath && pubPath && existsSync(privPath) && existsSync(pubPath)) {
    return {
      privateKey: readFileSync(privPath),
      publicKey: readFileSync(pubPath),
      signOptions: { algorithm: "RS256", issuer, expiresIn },
      verifyOptions: { algorithms: ["RS256"], issuer },
    } as unknown as JwtModuleOptions;
  }

  // Fail closed: in production we refuse to start without a real secret/keys,
  // so a misconfigured deployment can never fall back to a source-visible
  // default that would let anyone forge admin tokens.
  if (!process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "JWT misconfiguration: set JWT_SECRET (HS256) or JWT_PRIVATE_KEY_PATH + " +
          "JWT_PUBLIC_KEY_PATH (RS256). Refusing to start with an insecure default in production.",
      );
    }
    // Dev/test only: a clearly-named throwaway secret so the suite still runs.
    // Never reached in production thanks to the guard above.
    process.env.JWT_SECRET = "dev-only-insecure-jwt-secret";
  }

  return {
    secret: process.env.JWT_SECRET,
    signOptions: { algorithm: "HS256", issuer, expiresIn },
    verifyOptions: { algorithms: ["HS256"], issuer },
  } as unknown as JwtModuleOptions;
}
