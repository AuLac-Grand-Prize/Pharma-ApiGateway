import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { CREDENTIAL_PROVIDER, type CredentialProvider } from "./credential.provider";
import { ZALO_VERIFIER, type ZaloVerifier } from "./zalo.verifier";

@Injectable()
export class AuthService {
  constructor(
    private readonly jwt: JwtService,
    @Inject(CREDENTIAL_PROVIDER) private readonly credentials: CredentialProvider,
    @Inject(ZALO_VERIFIER) private readonly zalo: ZaloVerifier,
  ) {}

  /** Pharmacist login: verifies credentials, then mints a role-scoped JWT. */
  async loginPharmacist(username: string, password: string) {
    const user = await this.credentials.verify(username, password);
    if (!user) throw new UnauthorizedException("Invalid credentials");
    return {
      accessToken: await this.jwt.signAsync({ sub: user.username, role: user.role }),
    };
  }

  /** Patient login: verifies the Zalo access token, then mints a BENH_NHAN JWT. */
  async exchangeZalo(zaloAccessToken: string) {
    const zuser = await this.zalo.verify(zaloAccessToken);
    if (!zuser) throw new UnauthorizedException("Invalid Zalo access token");
    return {
      accessToken: await this.jwt.signAsync({ sub: `zalo:${zuser.id}`, role: "BENH_NHAN" }),
    };
  }
}
