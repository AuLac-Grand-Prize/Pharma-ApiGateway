import { IsNotEmpty, IsString } from "class-validator";

export class ZaloExchangeDto {
  @IsString()
  @IsNotEmpty()
  zaloAccessToken!: string;
}
