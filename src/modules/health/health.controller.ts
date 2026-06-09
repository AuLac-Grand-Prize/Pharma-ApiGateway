import { Controller, Get } from "@nestjs/common";
import { HealthCheck, HealthCheckService, HttpHealthIndicator } from "@nestjs/terminus";
import { ConfigService } from "@nestjs/config";
import { Public } from "../../common/decorators/public.decorator";

@Controller("health")
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator,
    private config: ConfigService,
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  check() {
    const ai = this.config.get("ai")!;
    return this.health.check([
      () => this.http.pingCheck("vietdrugai", `${ai.vietdrugai}/health`),
      () => this.http.pingCheck("prescriptionvision", `${ai.prescriptionvision}/health`),
      () => this.http.pingCheck("pharmagpt", `${ai.pharmagpt}/health`),
      () => this.http.pingCheck("demandforecast", `${ai.demandforecast}/health`),
    ]);
  }
}
