"use client";

import Image from "next/image";
import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  CATEGORY_OPTIONS,
  MAX_IMAGE_URL_LENGTH,
  PRODUCT_CATEGORIES,
  formatRupiah,
  isValidImageUrl,
  type CategoryFilter,
  type Product,
  type ProductCategory,
} from "@/lib/catalog";
import { SITE_CONFIG } from "@/lib/site-config";
import { ApparelIllustration } from "@/components/ApparelIllustration";

interface CatalogClientProps {
  initialProducts: Product[];
  dbError: string | null;
}

interface StatusMessage {
  type: "success" | "error";
  text: string;
}

const MAX_DIMENSION = 720;

async function compressImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new window.Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error("File gambar tidak dapat dibaca."));
      element.src = objectUrl;
    });

    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(img.width || 1, img.height || 1)
    );
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser tidak mendukung pemrosesan gambar.");
    }

    ctx.fillStyle = "#ECE9E2";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let dataUrl = canvas.toDataURL("image/jpeg", 0.82);
    if (dataUrl.length > MAX_IMAGE_URL_LENGTH) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.62);
    }
    if (dataUrl.length > MAX_IMAGE_URL_LENGTH) {
      throw new Error(
        "Ukuran foto masih terlalu besar setelah dikompres. Pilih gambar yang lebih kecil."
      );
    }

    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function CatalogClient({
  initialProducts,
  dbError,
}: CatalogClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");

  // Form state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Tops");
  const [description, setDescription] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadedImageDataUrl, setUploadedImageDataUrl] = useState<
    string | null
  >(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<StatusMessage | null>(
    null
  );

  const activeImagePreview =
    uploadedImageDataUrl ||
    (imageUrlInput.trim().length > 0 && isValidImageUrl(imageUrlInput.trim())
      ? imageUrlInput.trim()
      : null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setStatusMessage(null);
    if (!file.type.startsWith("image/")) {
      setStatusMessage({
        type: "error",
        text: "Pilih file gambar yang valid (JPG, PNG, atau WebP).",
      });
      return;
    }

    setIsProcessingImage(true);
    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      setUploadedImageDataUrl(compressedDataUrl);
      setUploadedFileName(file.name);
      setImageUrlInput("");
    } catch (error) {
      setStatusMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Gagal memproses file foto.",
      });
    } finally {
      setIsProcessingImage(false);
    }
  }

  function clearSelectedPhoto() {
    setUploadedImageDataUrl(null);
    setUploadedFileName(null);
    setImageUrlInput("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const filteredProducts = useMemo(() => {
    if (selectedCategory === "All") {
      return products;
    }
    return products.filter((item) => item.category === selectedCategory);
  }, [products, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      All: products.length,
      Tops: 0,
      Outerwear: 0,
      Pants: 0,
      Accessories: 0,
    };
    for (const item of products) {
      counts[item.category] += 1;
    }
    return counts;
  }, [products]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatusMessage(null);

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const numericPrice = Number(price.replace(/[^0-9]/g, ""));

    if (trimmedName.length < 2) {
      setStatusMessage({
        type: "error",
        text: "Nama produk minimal 2 karakter.",
      });
      return;
    }

    if (!Number.isInteger(numericPrice) || numericPrice < 1000) {
      setStatusMessage({
        type: "error",
        text: "Harga minimal Rp1.000 (angka bulat).",
      });
      return;
    }

    if (trimmedDescription.length < 5) {
      setStatusMessage({
        type: "error",
        text: "Deskripsi singkat minimal 5 karakter.",
      });
      return;
    }

    const finalImageUrl = uploadedImageDataUrl || imageUrlInput.trim();
    if (finalImageUrl.length > 0 && !isValidImageUrl(finalImageUrl)) {
      setStatusMessage({
        type: "error",
        text: "URL gambar harus diawali http:// atau https:// (atau upload file foto).",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          price: numericPrice,
          category,
          description: trimmedDescription,
          imageUrl: finalImageUrl.length > 0 ? finalImageUrl : null,
        }),
      });

      const payload = (await response.json()) as {
        product?: Product;
        message?: string;
        error?: string;
      };

      if (!response.ok || !payload.product) {
        setStatusMessage({
          type: "error",
          text:
            payload.error ||
            "Gagal menyimpan produk. Periksa koneksi database Postgres.",
        });
        return;
      }

      setProducts((prev) => [payload.product!, ...prev]);
      setSelectedCategory("All");
      setName("");
      setPrice("");
      setCategory("Tops");
      setDescription("");
      clearSelectedPhoto();
      setStatusMessage({
        type: "success",
        text:
          payload.message ||
          "Produk berhasil ditambahkan dan tersimpan di database Postgres.",
      });
      router.refresh();
    } catch {
      setStatusMessage({
        type: "error",
        text: "Terjadi gangguan jaringan saat mengirim data ke server.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-12 sm:px-6 lg:px-8">
      {/* Collection Hero */}
      <section className="text-center">
        <p className="text-[11px] font-semibold tracking-[0.24em] text-[#7A746B] uppercase">
          {SITE_CONFIG.brandTagline} · {SITE_CONFIG.locationLabel}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#141414] sm:text-4xl">
          {SITE_CONFIG.collectionTitle}
        </h1>
        <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#666159]">
          {SITE_CONFIG.collectionSubtitle}
        </p>

        {/* Category Filter Tabs */}
        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
          role="tablist"
          aria-label="Filter kategori produk pakaian"
        >
          {CATEGORY_OPTIONS.map((option) => {
            const isActive = selectedCategory === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(option.value)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition ${
                  isActive
                    ? "bg-[#141414] text-[#F4F2EE] shadow-xs"
                    : "border border-[#DDD7CD] bg-[#ECE9E2]/80 text-[#4F4B44] hover:border-[#141414] hover:text-[#141414]"
                }`}
              >
                {option.label}{" "}
                <span
                  className={`ml-1 text-[11px] ${
                    isActive ? "text-[#C9C3B8]" : "text-[#8A847A]"
                  }`}
                >
                  ({categoryCounts[option.value]})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Database Warning Banner (only shown if DB is unreachable/unconfigured) */}
      {dbError && (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950"
        >
          <p className="font-semibold">
            Koneksi Database Postgres Belum Tersedia
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-900">
            {dbError} Pastikan variabel environment{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
              DATABASE_URL
            </code>{" "}
            sudah terhubung melalui Vercel Marketplace (Neon / Supabase) atau{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
              .env.local
            </code>
            .
          </p>
        </div>
      )}

      {/* Main Content: Add Form + Product Catalog */}
      <section className="mt-10 grid items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Add Product Form */}
        <div
          id="tambah-produk"
          className="rounded-2xl border border-[#DDD7CD] bg-[#FAF9F6] p-6 shadow-xs lg:sticky lg:top-24 lg:col-span-4"
        >
          <div className="border-b border-[#EAE5DC] pb-4">
            <h2 className="text-base font-bold text-[#141414]">
              Tambah produk
            </h2>
            <p className="mt-1 text-xs text-[#6B665D]">
              Data disimpan langsung ke database Postgres.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="product-name"
                className="block text-xs font-semibold text-[#2E2B27]"
              >
                Nama produk
              </label>
              <input
                id="product-name"
                name="name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Boxy Linen Shirt"
                className="mt-1.5 w-full rounded-xl border border-[#D8D2C7] bg-white px-3.5 py-2.5 text-sm text-[#141414] placeholder:text-[#A39D92] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="product-price"
                  className="block text-xs font-semibold text-[#2E2B27]"
                >
                  Harga (Rp)
                </label>
                <input
                  id="product-price"
                  name="price"
                  type="number"
                  required
                  min={1000}
                  step={1000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="189000"
                  className="mt-1.5 w-full rounded-xl border border-[#D8D2C7] bg-white px-3.5 py-2.5 text-sm text-[#141414] placeholder:text-[#A39D92] focus:border-[#141414] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="product-category"
                  className="block text-xs font-semibold text-[#2E2B27]"
                >
                  Kategori
                </label>
                <select
                  id="product-category"
                  name="category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ProductCategory)
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D8D2C7] bg-white px-3 py-2.5 text-sm text-[#141414] focus:border-[#141414] focus:outline-none"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="product-description"
                className="block text-xs font-semibold text-[#2E2B27]"
              >
                Deskripsi singkat
              </label>
              <textarea
                id="product-description"
                name="description"
                required
                rows={3}
                maxLength={300}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Bahan, potongan, dan detail singkat produk..."
                className="mt-1.5 w-full resize-none rounded-xl border border-[#D8D2C7] bg-white px-3.5 py-2.5 text-sm text-[#141414] placeholder:text-[#A39D92] focus:border-[#141414] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="product-photo"
                  className="block text-xs font-semibold text-[#2E2B27]"
                >
                  Foto produk (opsional)
                </label>
                {(uploadedImageDataUrl || imageUrlInput.trim().length > 0) && (
                  <button
                    type="button"
                    onClick={clearSelectedPhoto}
                    className="cursor-pointer text-[11px] font-medium text-[#6B665D] underline underline-offset-2 hover:text-[#141414]"
                  >
                    Hapus foto
                  </button>
                )}
              </div>

              <input
                ref={fileInputRef}
                id="product-photo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-[#CFC8BC] bg-white px-3 py-2 text-xs text-[#5F5B53] file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#ECE9E2] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#141414] hover:border-[#141414]"
              />

              {uploadedFileName && (
                <p className="mt-1 text-[11px] text-emerald-800">
                  Foto siap diunggah: {uploadedFileName}
                </p>
              )}

              <input
                id="product-image-url"
                name="imageUrl"
                type="url"
                value={imageUrlInput}
                onChange={(e) => {
                  setImageUrlInput(e.target.value);
                  if (uploadedImageDataUrl) {
                    setUploadedImageDataUrl(null);
                    setUploadedFileName(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }
                }}
                placeholder="Atau tempel URL foto (https://...)"
                className="mt-2 w-full rounded-xl border border-[#D8D2C7] bg-white px-3.5 py-2 text-xs text-[#141414] placeholder:text-[#A39D92] focus:border-[#141414] focus:outline-none"
              />

              {activeImagePreview && (
                <div className="relative mt-2.5 h-32 w-full overflow-hidden rounded-xl border border-[#DDD7CD] bg-[#ECE9E2]">
                  <Image
                    unoptimized
                    src={activeImagePreview}
                    alt="Preview foto produk"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
            </div>

            {statusMessage && (
              <div
                role="status"
                className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                  statusMessage.type === "success"
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border border-rose-200 bg-rose-50 text-rose-900"
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || isProcessingImage}
              className="w-full cursor-pointer rounded-xl bg-[#141414] px-4 py-2.5 text-sm font-semibold text-[#F4F2EE] transition hover:bg-[#2C2A27] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isProcessingImage
                ? "Memproses foto..."
                : isSubmitting
                  ? "Menyimpan..."
                  : "Simpan produk"}
            </button>
          </form>
        </div>

        {/* Right Column: Product Catalog Grid */}
        <div className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between border-b border-[#E2DDD4] pb-3">
            <div>
              <h2 className="text-base font-bold text-[#141414]">
                Daftar produk
              </h2>
              <p className="text-xs text-[#6B665D]">
                {selectedCategory === "All"
                  ? "Menampilkan seluruh koleksi tersimpan"
                  : `Kategori: ${selectedCategory}`}
              </p>
            </div>
            <span className="rounded-full border border-[#DDD7CD] bg-[#ECE9E2] px-3 py-1 text-xs font-semibold text-[#4A463F]">
              {filteredProducts.length} produk
            </span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D5CFC4] bg-[#FAF9F6] px-6 py-12 text-center">
              <p className="text-sm font-semibold text-[#141414]">
                Belum ada produk pada kategori ini
              </p>
              <p className="mt-1 text-xs text-[#6B665D]">
                Tambahkan produk baru melalui formulir di samping atau pilih
                tab &ldquo;All&rdquo;.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product, index) => (
                <article
                  key={product.id}
                  className="group flex flex-col justify-between rounded-2xl border border-[#E2DDD4] bg-[#FAF9F6] p-3.5 transition hover:border-[#C5BEB1] hover:shadow-sm"
                >
                  <div>
                    <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl bg-[#ECE9E2]">
                      <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-[#FAF9F6]/90 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#4A463F] uppercase shadow-xs">
                        {product.category}
                      </span>
                      {product.imageUrl ? (
                        <Image
                          unoptimized
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          className="object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <ApparelIllustration
                          category={product.category}
                          name={product.name}
                          index={index}
                        />
                      )}
                    </div>

                    <div className="mt-3.5 px-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#141414]">
                          {product.name}
                        </h3>
                      </div>
                      <p className="mt-1 font-mono text-xs font-semibold text-[#3C3832]">
                        {formatRupiah(product.price)}
                      </p>
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#6B665D]">
                        {product.description}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Editorial Lookbook Strip featuring Winter Season & Moto-Sport Capsule */}
      <section className="mt-14 overflow-hidden rounded-2xl border border-[#DDD7CD] bg-[#E8E3DA]">
        <div className="grid md:grid-cols-12">
          <div className="flex flex-col justify-center px-6 py-8 sm:px-10 md:col-span-5">
            <p className="text-[11px] font-semibold tracking-[0.26em] text-[#5F594F] uppercase">
              NEW ARRIVALS · WINTER SEASON
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-[0.08em] text-[#141414] sm:text-3xl">
              CAPSULE DROP 2026
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#524D45]">
              Koleksi outerwear pilihan seperti Moto-Sport Leather Racing Jacket
              dan Winter Boxy Leather Jacket. Seluruh data produk terhubung ke
              PostgreSQL terkelola sehingga tetap persisten di cloud.
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setSelectedCategory("Outerwear")}
                className="cursor-pointer rounded-full bg-[#141414] px-5 py-2 text-xs font-semibold tracking-wider text-[#F4F2EE] uppercase transition hover:bg-[#2C2A27]"
              >
                Lihat Koleksi Outerwear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 p-4 md:col-span-7 md:p-5">
            <div className="relative h-64 overflow-hidden rounded-xl bg-[#D8D3C8] sm:h-72">
              <Image
                unoptimized
                src="/images/moto-sport-jacket.jpg"
                alt="Moto-Sport Leather Racing Jacket"
                fill
                className="object-cover object-top"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#141414]/80 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#F4F2EE] uppercase">
                Moto-Sport Capsule
              </span>
            </div>
            <div className="relative h-64 overflow-hidden rounded-xl bg-[#D8D3C8] sm:h-72">
              <Image
                unoptimized
                src="/images/winter-leather-jacket.jpg"
                alt="New Arrivals Winter Season Leather Jacket"
                fill
                className="object-cover object-top"
              />
              <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#141414]/80 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#F4F2EE] uppercase">
                Winter Season
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
