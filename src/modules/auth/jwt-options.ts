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

  const secret = process.env.JWT_SECRET ?? "dev-insecure-secret-change-me";
  return {
    secret,
    signOptions: { algorithm: "HS256", issuer, expiresIn },
    verifyOptions: { algorithms: ["HS256"], issuer },
  } as unknown as JwtModuleOptions;
}
