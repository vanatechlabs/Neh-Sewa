export interface Config {
  port: number;
  production: boolean;
  mongoUri: string;
  mongoDb: string;
  adminOrigins: string[];
  /** The website, told to refresh when published content changes. */
  websiteUrl: string;
  internalKey: string;
  trustProxy: number;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const production = env.NODE_ENV === "production";
  const internalKey = env.INTERNAL_API_KEY ?? "";
  if (production && internalKey.length < 32) {
    throw new Error("INTERNAL_API_KEY must be set to at least 32 characters in production.");
  }
  if (!env.MONGODB_URI) throw new Error("MONGODB_URI is missing. Copy .env.example to .env and fill it in.");
  return {
    port: Number(env.PORT) || 4000,
    production,
    mongoUri: env.MONGODB_URI,
    mongoDb: env.MONGODB_DB || "nehsewa",
    adminOrigins: (env.ADMIN_ORIGIN || "http://localhost:5173")
      .split(",")
      .map((s) => s.trim().replace(/\/$/, ""))
      .filter(Boolean),
    websiteUrl: (env.WEBSITE_URL || "http://localhost:3000").replace(/\/$/, ""),
    internalKey,
    trustProxy: Number(env.TRUST_PROXY) || 0,
  };
}
