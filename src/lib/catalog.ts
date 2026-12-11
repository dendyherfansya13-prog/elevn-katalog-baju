export const PRODUCT_CATEGORIES = [
  "Tops",
  "Outerwear",
  "Pants",
  "Accessories",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export type CategoryFilter = "All" | ProductCategory;

export const CATEGORY_OPTIONS: {
  value: CategoryFilter;
  label: string;
  shortLabel: string;
}[] = [
  { value: "All", label: "All", shortLabel: "All" },
  { value: "Tops", label: "Tops / Kaos", shortLabel: "Tops" },
  { value: "Outerwear", label: "Outerwear / Jaket", shortLabel: "Outerwear" },
  { value: "Pants", label: "Pants / Celana", shortLabel: "Pants" },
  { value: "Accessories", label: "Accessories", shortLabel: "Accessories" },
];

export interface Product {
  id: number;
  name: string;
  price: number;
  category: ProductCategory;
  description: string;
  imageUrl: string | null;
  createdAt: string;
}

export interface CreateProductInput {
  name: string;
  price: number;
  category: ProductCategory;
  description: string;
  imageUrl?: string | null;
}

export const MAX_IMAGE_URL_LENGTH = 700_000;

export function isValidImageUrl(value: string): boolean {
  if (!value || value.length > MAX_IMAGE_URL_LENGTH) {
    return false;
  }

  if (value.startsWith("data:image/")) {
    return /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(
      value
    );
  }

  if (value.startsWith("/")) {
    return !value.startsWith("//");
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function isValidCategory(value: string): value is ProductCategory {
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value);
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\s+/g, "");
}

export const FEATURED_DROP_PRODUCTS: CreateProductInput[] = [
  {
    name: "Moto-Sport Leather Racing Jacket",
    price: 649000,
    category: "Outerwear",
    description:
      "Jaket kulit racing two-tone krem dan hitam bergaya streetwear dengan detail bordir Moto-Sport.",
    imageUrl: "/images/moto-sport-jacket.jpg",
  },
  {
    name: "Winter Boxy Leather Jacket",
    price: 589000,
    category: "Outerwear",
    description:
      "Jaket kulit cokelat tua potongan boxy dengan dua saku dada flap dan karet pinggang elastis.",
    imageUrl: "/images/winter-leather-jacket.jpg",
  },
];

export const SEED_PRODUCTS: CreateProductInput[] = [
  ...FEATURED_DROP_PRODUCTS,
  {
    name: "Boxy Shirt Jacket",
    price: 329000,
    category: "Outerwear",
    description:
      "Jaket kemeja potongan boxy berbahan katun twill tebal dengan saku depan fungsional.",
  },
  {
    name: "Oversized Fleece Hoodie",
    price: 289000,
    category: "Tops",
    description:
      "Hoodie fleece katun 330 gsm yang hangat dan lembut dengan siluet bahu jatuh.",
  },
  {
    name: "Corduroy Work Jacket",
    price: 389000,
    category: "Outerwear",
    description:
      "Jaket kerja berbahan korduroi cokelat tua dengan kerah klasik dan ritsleting metal.",
  },
  {
    name: "Heavyweight Pocket Tee",
    price: 149000,
    category: "Tops",
    description:
      "Kaus katun combed 20s potongan santai, adem dipakai harian dan tidak mudah melar.",
  },
  {
    name: "Relaxed Cargo Pant",
    price: 279000,
    category: "Pants",
    description:
      "Celana kargo potongan longgar warna khaki dengan enam saku utilitas dan bahan ripstop.",
  },
  {
    name: "Wide Leg Charcoal Pant",
    price: 259000,
    category: "Pants",
    description:
      "Celana panjang wide-leg berbahan katun kanvas lembut untuk tampilan kasual rapi.",
  },
  {
    name: "Flannel Check Overshirt",
    price: 249000,
    category: "Outerwear",
    description:
      "Kemeja flanel motif kotak monokrom hangat yang cocok dijadikan luaran maupun atasan.",
  },
  {
    name: "Canvas Everyday Tote & Cap",
    price: 165000,
    category: "Accessories",
    description:
      "Paket tas jinjing kanvas 12 oz dan topi baseball bordir minimalis warna netral.",
  },
];
