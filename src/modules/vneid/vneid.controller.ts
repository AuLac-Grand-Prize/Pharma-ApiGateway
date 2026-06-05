import { Body, Controller, Post } from "@nestjs/common";

@Controller("vneid")
export class VneidController {
  @Post("verify")
  verify(@Body() body: { vneIdToken: string; patientId: string }) {
    // TODO: call VNeID API + return masked profile
    return { verified: false, body };
  }
}
