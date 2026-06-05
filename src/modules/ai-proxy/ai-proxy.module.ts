import { Module } from "@nestjs/common";
import { HttpModule } from "@nestjs/axios";
import { AiProxyController } from "./ai-proxy.controller";
import { AiProxyService } from "./ai-proxy.service";

@Module({
  imports: [HttpModule.register({ timeout: 15_000 })],
  controllers: [AiProxyController],
  providers: [AiProxyService],
})
export class AiProxyModule {}
