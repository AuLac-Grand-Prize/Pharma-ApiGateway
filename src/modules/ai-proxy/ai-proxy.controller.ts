import { Body, Controller, Post } from "@nestjs/common";
import { AiProxyService } from "./ai-proxy.service";

@Controller("clinical")
export class AiProxyController {
  constructor(private readonly proxy: AiProxyService) {}

  @Post("check-interactions")
  checkInteractions(@Body() body: unknown) {
    return this.proxy.forward("vietdrugai", "/v1/check-interactions", body);
  }

  @Post("parse-prescription")
  parsePrescription(@Body() body: unknown) {
    return this.proxy.forward("prescriptionvision", "/v1/parse-prescription", body);
  }

  @Post("ask-pharmacist")
  askPharmacist(@Body() body: unknown) {
    return this.proxy.forward("pharmagpt", "/v1/chat/completions", body);
  }

  @Post("forecast")
  forecast(@Body() body: unknown) {
    return this.proxy.forward("demandforecast", "/v1/forecast", body);
  }
}
