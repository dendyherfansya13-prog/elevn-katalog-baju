import Link from "next/link";
import { checkDatabaseHealth } from "@/lib/db";
import { SITE_CONFIG } from "@/lib/site-config";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  const dbHealth = await checkDatabaseHealth();
  const checkedAt = new Date().toISOString();
  const environmentName =
    process.env.VERCEL_ENV || process.env.NODE_ENV || "local";

  const jsonPreview = {
    status: dbHealth.connected ? "ok" : "degraded",
    httpStatus: 200,
    app: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandTagline}`,
    environment: environmentName,
    database: {
      connected: dbHealth.connected,
      configured: dbHealth.configured,
      envVariable: dbHealth.envVariableUsed,
      latencyMs: dbHealth.latencyMs,
      version: dbHealth.postgresVersion,
      serverTime: dbHealth.serverTime,
      productCount: dbHealth.productCount,
      error: dbHealth.errorMessage,
    },
    checkedAt,
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F2EE] text-[#141414]">
      <SiteHeader dbConnected={dbHealth.connected} activePath="/health" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#DDD7CD] bg-[#FAF9F6] p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE5DC] pb-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-[#7A746B] uppercase">
                System &amp; Database Diagnostics
              </p>
              <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#141414]">
                Health Check (`/health`)
              </h1>
            </div>

            <span
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold ${
                dbHealth.connected
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border border-amber-200 bg-amber-50 text-amber-900"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  dbHealth.connected ? "bg-emerald-600" : "bg-amber-600"
                }`}
              />
              HTTP 200 ·{" "}
              {dbHealth.connected ? "App & Postgres Healthy" : "DB Disconnected"}
            </span>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E5E0D7] bg-[#F4F2EE] p-4">
              <p className="text-xs font-semibold tracking-wider text-[#6B665D] uppercase">
                Status Aplikasi
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6B665D]">Aplikasi</dt>
                  <dd className="font-semibold text-[#141414]">
                    {SITE_CONFIG.brandName} ({SITE_CONFIG.brandTagline})
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6B665D]">Status HTTP</dt>
                  <dd className="font-mono font-semibold text-emerald-700">
                    200 OK
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6B665D]">Environment</dt>
                  <dd className="font-mono text-[#141414]">
                    {environmentName}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6B665D]">Waktu Pengecekan</dt>
                  <dd className="font-mono text-[#141414]">{checkedAt}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-[#E5E0D7] bg-[#F4F2EE] p-4">
              <p className="text-xs font-semibold tracking-wider text-[#6B665D] uppercase">
                Koneksi PostgreSQL
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6B665D]">Status Koneksi</dt>
                  <dd
                    className={`font-semibold ${
                      dbHealth.connected ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    {dbHealth.connected ? "Connected" : "Disconnected"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6B665D]">Env Variable</dt>
                  <dd className="font-mono text-[#141414]">
                    {dbHealth.envVariableUsed ?? "Belum diset"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6B665D]">Latensi Query</dt>
                  <dd className="font-mono text-[#141414]">
                    {dbHealth.latencyMs !== null
                      ? `${dbHealth.latencyMs} ms`
                      : "-"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#6B665D]">Jumlah Produk di DB</dt>
                  <dd className="font-mono font-semibold text-[#141414]">
                    {dbHealth.productCount !== null
                      ? `${dbHealth.productCount} produk`
                      : "-"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {dbHealth.errorMessage && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
              <strong>Detail Error:</strong> {dbHealth.errorMessage}
            </div>
          )}

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-wider text-[#6B665D] uppercase">
                Preview JSON Response (`/api/health`)
              </p>
              <Link
                href="/api/health"
                className="text-xs font-semibold text-[#141414] underline underline-offset-4 hover:text-[#4B4641]"
              >
                Buka /api/health →
              </Link>
            </div>
            <pre className="mt-2.5 overflow-x-auto rounded-xl bg-[#181715] p-4 font-mono text-xs leading-relaxed text-[#EBE8E1]">
              {JSON.stringify(jsonPreview, null, 2)}
            </pre>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
