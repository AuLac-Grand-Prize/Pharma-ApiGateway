import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { buildJwtOptions } from "./jwt-options";
import { CREDENTIAL_PROVIDER, SeedCredentialProvider } from "./credential.provider";
import { ZALO_VERIFIER, HttpZaloVerifier } from "./zalo.verifier";

@Module({
  imports: [PassportModule, JwtModule.registerAsync({ useFactory: () => buildJwtOptions() })],
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: CREDENTIAL_PROVIDER, useClass: SeedCredentialProvider },
    { provide: ZALO_VERIFIER, useClass: HttpZaloVerifier },
  ],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
