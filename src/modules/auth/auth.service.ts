import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthService {
  constructor(private readonly jwt: JwtService) {}

  async loginPharmacist(username: string, _password: string) {
    // TODO: verify credentials against pharmacy DB
    return {
      accessToken: await this.jwt.signAsync(
        { sub: username, role: "DS_TRUONG" },
        { expiresIn: "15m" },
      ),
    };
  }

  async exchangeZalo(_zaloAccessToken: string) {
    // TODO: verify with Zalo OAuth, fetch user, mint our JWT with role=BENH_NHAN
    return {
      accessToken: await this.jwt.signAsync(
        { sub: "patient-stub", role: "BENH_NHAN" },
        { expiresIn: "15m" },
      ),
    };
  }
}
