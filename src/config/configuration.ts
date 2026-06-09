export const configuration = () => ({
  port: Number(process.env.PORT ?? 8080),
  jwt: {
    secret: process.env.JWT_SECRET,
    publicKeyPath: process.env.JWT_PUBLIC_KEY_PATH,
    privateKeyPath: process.env.JWT_PRIVATE_KEY_PATH,
    issuer: process.env.JWT_ISSUER,
    ttlAccess: process.env.JWT_TTL_ACCESS ?? "15m",
    ttlRefresh: process.env.JWT_TTL_REFRESH ?? "30d",
  },
  zalo: {
    appId: process.env.ZALO_OAUTH_APP_ID,
    secret: process.env.ZALO_OAUTH_SECRET,
    callbackUrl: process.env.ZALO_OAUTH_CALLBACK_URL,
  },
  redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",
  ai: {
    vietdrugai: process.env.VIETDRUGAI_URL!,
    prescriptionvision: process.env.PRESCRIPTIONVISION_URL!,
    pharmagpt: process.env.PHARMAGPT_URL!,
    demandforecast: process.env.DEMANDFORECAST_URL!,
    internalToken: process.env.INTERNAL_AI_TOKEN!,
  },
  external: {
    moh: { baseUrl: process.env.MOH_BASE_URL!, apiKey: process.env.MOH_API_KEY! },
    vneid: { baseUrl: process.env.VNEID_BASE_URL!, apiKey: process.env.VNEID_API_KEY! },
    bhyt: { baseUrl: process.env.BHYT_BASE_URL!, apiKey: process.env.BHYT_API_KEY! },
  },
  rateLimit: {
    pharmacist: Number(process.env.RATE_LIMIT_PHARMACIST ?? 120),
    patient: Number(process.env.RATE_LIMIT_PATIENT ?? 30),
    public: Number(process.env.RATE_LIMIT_PUBLIC ?? 10),
  },
});
