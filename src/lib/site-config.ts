export const SITE_CONFIG = {
  brandName: "ELEVN",
  brandTagline: "Katalog Busana Lokal",
  collectionTitle: "SHOP COLLECTION",
  collectionSubtitle:
    "Busana harian produksi UMKM lokal — potongan rapi, bahan nyaman, dan tahan lama.",
  locationLabel: "Atelier Lokal · Indonesia",
  studentName: process.env.NEXT_PUBLIC_STUDENT_NAME || "[Mohamad Dendy Herfansya]",
  studentNim: process.env.NEXT_PUBLIC_STUDENT_NIM || "[241011700431]",
} as const;

export function getAttributionText(): string {
  return `Dibuat oleh ${SITE_CONFIG.studentName}, NIM ${SITE_CONFIG.studentNim} — Tugas Cloud Computing, di-deploy di Vercel`;
}
