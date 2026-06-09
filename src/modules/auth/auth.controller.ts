import { Body, Controller, Post } from "@nestjs/common";
import { Public } from "../../common/decorators/public.decorator";
import { AuthService } from "./auth.service";
import { LoginDto } from "./dto/login.dto";
import { ZaloExchangeDto } from "./dto/zalo-exchange.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post("login")
  login(@Body() body: LoginDto) {
    return this.auth.loginPharmacist(body.username, body.password);
  }

  @Public()
  @Post("zalo/exchange")
  exchangeZaloToken(@Body() body: ZaloExchangeDto) {
    return this.auth.exchangeZalo(body.zaloAccessToken);
  }
}
