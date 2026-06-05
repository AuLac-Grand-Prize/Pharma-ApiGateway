import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ROLES_KEY } from "../decorators/roles.decorator";

export type Role = "DS_TRUONG" | "DS_PHU" | "BENH_NHAN" | "BV" | "BYT";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const allowed = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!allowed?.length) return true;
    const { user } = ctx.switchToHttp().getRequest();
    if (!user || !allowed.includes(user.role)) throw new ForbiddenException();
    return true;
  }
}
