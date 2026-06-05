import { Module } from "@nestjs/common";
import { DistributorsController } from "./distributors.controller";

@Module({ controllers: [DistributorsController] })
export class DistributorsModule {}
