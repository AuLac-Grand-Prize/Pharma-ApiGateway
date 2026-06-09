import { Body, Controller, Post } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";

@Controller("vneid")
@Roles("DS_TRUONG", "DS_PHU")
export class VneidController {
  @Post("verify")
  verify(@Body() body: { vneIdToken: string; patientId: string }) {
    // TODO: call VNeID API + return masked profile
    return { verified: false, body };
  }
}
