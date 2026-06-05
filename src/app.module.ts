import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { configuration } from "./config/configuration";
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
})
export class AppModule {}
