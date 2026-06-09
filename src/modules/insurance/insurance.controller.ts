import { Body, Controller, Post } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";

@Controller("insurance/bhyt")
@Roles("DS_TRUONG")
export class InsuranceController {
  @Post("claims")
  submitClaim(@Body() body: unknown) {
    // TODO: BHYT claim submission async
    return { queued: true, body };
  }
}
