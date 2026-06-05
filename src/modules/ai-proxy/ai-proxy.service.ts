import { HttpService } from "@nestjs/axios";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { firstValueFrom } from "rxjs";

type Engine = "vietdrugai" | "prescriptionvision" | "pharmagpt" | "demandforecast";

@Injectable()
export class AiProxyService {
  constructor(private readonly http: HttpService, private readonly config: ConfigService) {}

  async forward(engine: Engine, path: string, body: unknown): Promise<unknown> {
    const ai = this.config.get("ai")!;
    const url = `${ai[engine]}${path}`;
    const { data } = await firstValueFrom(
      this.http.post(url, body, {
        headers: { Authorization: `Bearer ${ai.internalToken}` },
      }),
    );
    return data;
  }
}
