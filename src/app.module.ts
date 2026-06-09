import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { configuration } from "./config/configuration";
import { JwtGuard } from "./common/guards/jwt.guard";
import { RolesGuard } from "./common/guards/roles.guard";
import { HealthModule } from "./modules/health/health.module";
import { AuthModule } from "./modules/auth/auth.module";
import { AiProxyModule } from "./modules/ai-proxy/ai-proxy.module";
import { FhirModule } from "./modules/fhir/fhir.module";
import { MohModule } from "./modules/moh/moh.module";
import { VneidModule } from "./modules/vneid/vneid.module";
import { InsuranceModule } from "./modules/insurance/insurance.module";
import { DistributorsModule } from "./modules/distributors/distributors.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    LoggerModule.forRoot({ pinoHttp: { autoLogging: true } }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    HealthModule,
    AuthModule,
    AiProxyModule,
    FhirModule,
    MohModule,
    VneidModule,
    InsuranceModule,
    DistributorsModule,
  ],
  providers: [
    // Global auth: JwtGuard runs first (sets req.user), then RolesGuard.
    { provide: APP_GUARD, useClass: JwtGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
