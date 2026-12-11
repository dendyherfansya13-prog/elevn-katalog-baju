import { NextRequest, NextResponse } from "next/server";
import { createProduct, listProducts } from "@/lib/db";
import {
  MAX_IMAGE_URL_LENGTH,
  isValidCategory,
  isValidImageUrl,
  type CategoryFilter,
  type ProductCategory,
} from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const rawCategory = request.nextUrl.searchParams.get("category") ?? "All";
    const category: CategoryFilter =
      rawCategory === "All" || isValidCategory(rawCategory)
        ? rawCategory
        : "All";

    const products = await listProducts(category);

    return NextResponse.json(
      {
        products,
        total: products.length,
        category,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Gagal mengambil daftar produk dari database.";

    return NextResponse.json(
      {
        error: message,
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: unknown;
      price?: unknown;
      category?: unknown;
      description?: unknown;
      imageUrl?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const rawCategory =
      typeof body.category === "string" ? body.category.trim() : "";
    const rawImageUrl =
      typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
    const parsedPrice =
      typeof body.price === "number"
        ? body.price
        : Number(String(body.price ?? "").replace(/[^0-9]/g, ""));

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Nama produk harus diisi antara 2 hingga 100 karakter." },
        { status: 400 }
      );
    }

    if (
      !Number.isFinite(parsedPrice) ||
      !Number.isInteger(parsedPrice) ||
      parsedPrice < 1000 ||
      parsedPrice > 100_000_000
    ) {
      return NextResponse.json(
        {
          error:
            "Harga produk harus berupa angka bulat antara Rp1.000 hingga Rp100.000.000.",
        },
        { status: 400 }
      );
    }

    if (!isValidCategory(rawCategory)) {
      return NextResponse.json(
        {
          error:
            "Kategori tidak valid. Pilih Tops, Outerwear, Pants, atau Accessories.",
        },
        { status: 400 }
      );
    }

    if (description.length < 5 || description.length > 300) {
      return NextResponse.json(
        {
          error:
            "Deskripsi singkat produk harus diisi antara 5 hingga 300 karakter.",
        },
        { status: 400 }
      );
    }

    if (rawImageUrl.length > 0) {
      if (rawImageUrl.length > MAX_IMAGE_URL_LENGTH) {
        return NextResponse.json(
          {
            error:
              "Ukuran foto terlalu besar. Gunakan gambar lain atau URL gambar yang lebih ringkas.",
          },
          { status: 400 }
        );
      }

      if (!isValidImageUrl(rawImageUrl)) {
        return NextResponse.json(
          {
            error:
              "Format foto/URL tidak valid. Upload file gambar (JPG/PNG/WebP) atau masukkan URL http(s) yang valid.",
          },
          { status: 400 }
        );
      }
    }

    const category: ProductCategory = rawCategory;
    const product = await createProduct({
      name,
      price: parsedPrice,
      category,
      description,
      imageUrl: rawImageUrl.length > 0 ? rawImageUrl : null,
    });

    return NextResponse.json(
      {
        product,
        message: "Produk berhasil disimpan ke database Postgres.",
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan saat menyimpan produk ke database.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
