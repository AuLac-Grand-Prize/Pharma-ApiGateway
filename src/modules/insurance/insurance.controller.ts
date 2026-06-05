import { Body, Controller, Post } from "@nestjs/common";

@Controller("insurance/bhyt")
export class InsuranceController {
  @Post("claims")
  submitClaim(@Body() body: unknown) {
    // TODO: BHYT claim submission async
    return { queued: true, body };
  }
}
