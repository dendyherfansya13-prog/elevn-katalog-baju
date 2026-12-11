import Link from "next/link";
import { SITE_CONFIG } from "@/lib/site-config";

interface SiteHeaderProps {
  dbConnected?: boolean;
  activePath?: "/" | "/health";
}

export function SiteHeader({
  dbConnected = true,
  activePath = "/",
}: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2DDD4] bg-[#F4F2EE]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="text-lg font-extrabold tracking-[0.2em] text-[#141414]">
            {SITE_CONFIG.brandName}
          </span>
          <span className="hidden border-l border-[#D5CFC4] pl-3 text-xs tracking-wide text-[#6B665D] sm:inline-block">
            {SITE_CONFIG.brandTagline}
          </span>
        </Link>

        <nav className="flex items-center gap-5 text-xs font-medium tracking-[0.12em] uppercase">
          <Link
            href="/"
            className={`transition ${
              activePath === "/"
                ? "text-[#141414] underline decoration-[#141414] underline-offset-8"
                : "text-[#6B665D] hover:text-[#141414]"
            }`}
          >
            Katalog
          </Link>
          <Link
            href="/#tambah-produk"
            className="hidden text-[#6B665D] transition hover:text-[#141414] sm:inline-block"
          >
            Tambah Produk
          </Link>
          <Link
            href="/health"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-wider transition ${
              activePath === "/health"
                ? "border-[#141414] bg-[#141414] text-[#F4F2EE]"
                : "border-[#D8D3C8] bg-[#ECE9E2] text-[#141414] hover:border-[#141414]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                dbConnected ? "bg-emerald-600" : "bg-amber-600"
              }`}
            />
            Health
          </Link>
        </nav>
      </div>
    </header>
  );
}
