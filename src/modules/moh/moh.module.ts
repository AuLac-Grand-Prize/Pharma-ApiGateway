import { Module } from "@nestjs/common";
import { MohController } from "./moh.controller";

@Module({ controllers: [MohController] })
export class MohModule {}
