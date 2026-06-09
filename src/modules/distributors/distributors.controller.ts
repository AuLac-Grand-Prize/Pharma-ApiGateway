import { Body, Controller, Get, Post } from "@nestjs/common";
import { Roles } from "../../common/decorators/roles.decorator";

@Controller("distributors")
@Roles("DS_TRUONG", "DS_PHU")
export class DistributorsController {
  @Get("catalog")
  catalog() {
    // TODO: aggregated B2B catalog
    return [];
  }

  @Post("orders")
  createOrder(@Body() body: unknown) {
    return { orderId: "stub", body };
  }
}
