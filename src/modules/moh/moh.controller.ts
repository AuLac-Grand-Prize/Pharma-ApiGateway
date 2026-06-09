import { Body, Controller, Post } from "@nestjs/common";

@Controller("moh/reports")
export class MohController {
  @Post("controlled-drugs")
  reportControlledDrugs(@Body() _body: unknown) {
    // TODO: enqueue → BullMQ worker uploads to MoH
    return { queued: true, payloadHash: "TODO" };
  }
}
