import { NextResponse } from "next/server";
import { checkDatabaseHealth } from "@/lib/db";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbHealth = await checkDatabaseHealth();
  const isHealthy = dbHealth.connected;

  return NextResponse.json(
    {
      status: isHealthy ? "ok" : "degraded",
      httpStatus: isHealthy ? 200 : 503,
      app: {
        name: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandTagline}`,
        environment: process.env.VERCEL_ENV || process.env.NODE_ENV || "local",
        region: process.env.VERCEL_REGION || "local",
      },
      database: {
        provider: "PostgreSQL (Managed)",
        status: dbHealth.connected ? "connected" : "disconnected",
        configured: dbHealth.configured,
        envVariable: dbHealth.envVariableUsed,
        latencyMs: dbHealth.latencyMs,
        version: dbHealth.postgresVersion,
        serverTime: dbHealth.serverTime,
        productCount: dbHealth.productCount,
        error: dbHealth.errorMessage,
      },
      checkedAt: new Date().toISOString(),
    },
    { status: isHealthy ? 200 : 503 }
  );
}
