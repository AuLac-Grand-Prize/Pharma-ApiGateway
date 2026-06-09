import { Injectable } from "@nestjs/common";
import axios from "axios";

export interface ZaloUser {
  id: string;
  name?: string;
}

/** Verifies a Zalo access token and resolves the Zalo user. */
export interface ZaloVerifier {
  verify(accessToken: string): Promise<ZaloUser | null>;
}

export const ZALO_VERIFIER = Symbol("ZALO_VERIFIER");

/**
 * Verifies a Zalo access token against the Zalo Graph API.
 *
 * Returns null on any failure — offline-safe: the gateway never mints a JWT
 * for an unverified Zalo session. This is the injectable seam; tests substitute
 * a fake so no network call is made.
 */
@Injectable()
export class HttpZaloVerifier implements ZaloVerifier {
  async verify(accessToken: string): Promise<ZaloUser | null> {
    if (!accessToken) return null;
    try {
      const { data } = await axios.get<{ id?: string; name?: string; error?: number }>(
        "https://graph.zalo.me/v2.0/me",
        {
          params: { fields: "id,name" },
          headers: { access_token: accessToken },
          timeout: 5_000,
        },
      );
      if (!data?.id) return null;
      return { id: String(data.id), name: data.name };
    } catch {
      return null;
    }
  }
}
