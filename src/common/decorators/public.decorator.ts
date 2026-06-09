import { SetMetadata } from "@nestjs/common";

/** Metadata key marking a route handler (or controller) as public. */
export const IS_PUBLIC_KEY = "isPublic";

/** Marks a route as exempt from the global JwtGuard (no auth required). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
