import { Module } from "@nestjs/common";
import { VneidController } from "./vneid.controller";

@Module({ controllers: [VneidController] })
export class VneidModule {}
