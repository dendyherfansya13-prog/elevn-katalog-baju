import Link from "next/link";
import { SITE_CONFIG, getAttributionText } from "@/lib/site-config";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-[#DED9D0] bg-[#ECE9E2]/70">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <p className="text-lg font-bold tracking-[0.18em] text-[#141414]">
              {SITE_CONFIG.brandName}
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5F5B53]">
              Timeless style, modern comfort, quality pieces crafted by local
              garment makers. Koleksi busana harian untuk aktivitas santai hingga
              semi-formal.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#141414] uppercase">
              Koleksi
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#5F5B53]">
              <li>Tops / Kaos</li>
              <li>Outerwear / Jaket</li>
              <li>Pants / Celana</li>
              <li>Accessories</li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-[#141414] uppercase">
              Sistem &amp; PaaS
            </p>
            <ul className="mt-3 space-y-2 text-xs text-[#5F5B53]">
              <li>
                <Link href="/" className="transition hover:text-[#141414]">
                  Halaman Katalog
                </Link>
              </li>
              <li>
                <Link
                  href="/health"
                  className="transition hover:text-[#141414]"
                >
                  Status Kesehatan (/health)
                </Link>
              </li>
              <li>
                <Link
                  href="/api/health"
                  className="transition hover:text-[#141414]"
                >
                  API Health (/api/health)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#DED9D0] pt-6 text-xs text-[#5F5B53] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-[#141414]">{getAttributionText()}</p>
          <p className="text-[#78736A]">
            © {new Date().getFullYear()} {SITE_CONFIG.brandName} ·{" "}
            {SITE_CONFIG.locationLabel}
          </p>
        </div>
      </div>
    </footer>
  );
}
