import { Body, Controller, Post } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";

@Controller("moh/reports")
@Roles("DS_TRUONG", "BYT")
export class MohController {
  @Post("controlled-drugs")
  reportControlledDrugs(@Body() _body: unknown) {
    // TODO: enqueue → BullMQ worker uploads to MoH
    return { queued: true, payloadHash: "TODO" };
  }
}
