import { Body, Controller, Get, Post } from "@nestjs/common";

@Controller("distributors")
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
