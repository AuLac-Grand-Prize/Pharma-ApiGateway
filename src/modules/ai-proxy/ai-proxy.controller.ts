import { Body, Controller, Post } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";
import { AiProxyService } from "./ai-proxy.service";

@Controller("clinical")
export class AiProxyController {
  constructor(private readonly proxy: AiProxyService) {}

  @Post("check-interactions")
  @Roles("DS_TRUONG", "DS_PHU", "BENH_NHAN")
  checkInteractions(@Body() body: unknown) {
    return this.proxy.forward("vietdrugai", "/v1/check-interactions", body);
  }

  @Post("parse-prescription")
  @Roles("DS_TRUONG", "DS_PHU")
  parsePrescription(@Body() body: unknown) {
    return this.proxy.forward("prescriptionvision", "/v1/parse-prescription", body);
  }

  @Post("ask-pharmacist")
  @Roles("DS_TRUONG", "DS_PHU", "BENH_NHAN")
  askPharmacist(@Body() body: unknown) {
    return this.proxy.forward("pharmagpt", "/v1/chat/completions", body);
  }

  @Post("forecast")
  @Roles("DS_TRUONG", "DS_PHU")
  forecast(@Body() body: unknown) {
    return this.proxy.forward("demandforecast", "/v1/forecast", body);
  }
}
