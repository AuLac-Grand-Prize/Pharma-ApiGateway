import { Injectable } from "@nestjs/common";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { Role } from "../../common/guards/roles.guard";

export interface PharmacyUser {
  username: string;
  role: Role;
}

/** Verifies pharmacist credentials. Swap the implementation for a DB-backed one later. */
export interface CredentialProvider {
  verify(username: string, password: string): Promise<PharmacyUser | null>;
}

export const CREDENTIAL_PROVIDER = Symbol("CREDENTIAL_PROVIDER");

interface SeedRecord {
  role: Role;
  salt: Buffer;
  hash: Buffer;
}

/**
 * Dev/seed credential store. Passwords are scrypt-hashed at startup (never
 * stored in plaintext) and compared in constant time. Replace with a
 * pharmacy-DB-backed provider in a later phase using the same interface.
 */
@Injectable()
export class SeedCredentialProvider implements CredentialProvider {
  private readonly store = new Map<string, SeedRecord>();

  constructor() {
    const seed: Array<[string, string, Role]> = [
      ["ds.truong", process.env.SEED_DS_TRUONG_PASSWORD ?? "duoctruong@123", "DS_TRUONG"],
      ["ds.phu", process.env.SEED_DS_PHU_PASSWORD ?? "duocphu@123", "DS_PHU"],
    ];
    for (const [username, password, role] of seed) {
      const salt = randomBytes(16);
      const hash = scryptSync(password, salt, 64);
      this.store.set(username, { role, salt, hash });
    }
  }

  async verify(username: string, password: string): Promise<PharmacyUser | null> {
    const rec = this.store.get(username);
    if (!rec) return null;
    const candidate = scryptSync(password, rec.salt, 64);
    if (candidate.length !== rec.hash.length || !timingSafeEqual(candidate, rec.hash)) {
      return null;
    }
    return { username, role: rec.role };
  }
}
