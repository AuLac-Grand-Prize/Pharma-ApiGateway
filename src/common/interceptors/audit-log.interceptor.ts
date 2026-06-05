import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Observable, tap } from "rxjs";
import { Logger } from "nestjs-pino";

@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(private readonly logger: Logger) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest();
    const start = Date.now();
    return next.handle().pipe(
      tap(() => {
        this.logger.log({
          msg: "audit",
          method: req.method,
          path: req.url,
          userId: req.user?.sub,
          role: req.user?.role,
          durationMs: Date.now() - start,
        });
      }),
    );
  }
}
