import { listProducts } from "@/lib/db";
import type { Product } from "@/lib/catalog";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CatalogClient } from "@/components/CatalogClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialProducts: Product[] = [];
  let dbError: string | null = null;

  try {
    initialProducts = await listProducts("All");
  } catch (error) {
    dbError =
      error instanceof Error
        ? error.message
        : "Tidak dapat terhubung ke database Postgres.";
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F2EE] text-[#141414]">
      <SiteHeader dbConnected={dbError === null} activePath="/" />
      <CatalogClient initialProducts={initialProducts} dbError={dbError} />
      <SiteFooter />
    </div>
  );
}
