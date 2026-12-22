import type { MetadataRoute } from "next";
import { demoProducts, storeCategories } from "@/lib/store-catalog";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  let products: { id: string; updatedAt?: Date }[] = demoProducts.map(p => ({ id: p.id }));
  let categories = storeCategories.map(c => c.slug);
  if (process.env.DATABASE_URL) {
    try {
      const { prisma } = await import("@/lib/prisma");
      const [rows, cats] = await Promise.all([
        prisma.product.findMany({ where: { status: "ACTIVE", category: { active: true, slug: { in: storeCategories.map(c => c.slug) } } }, select: { id: true, updatedAt: true } }),
        prisma.category.findMany({ where: { active: true, slug: { in: storeCategories.map(c => c.slug) } }, select: { slug: true } }),
      ]);
      if (rows.length) { products = rows.map(p => ({ id: String(p.id), updatedAt: p.updatedAt })); categories = cats.map(c => c.slug); }
    } catch { /* Preview catalogue remains available. */ }
  }
  return [
    { url: base }, { url: `${base}/shop` },
    ...categories.map(slug => ({ url: `${base}/shop?category=${encodeURIComponent(slug)}` })),
    ...products.map(p => ({ url: `${base}/product/${p.id}`, ...(p.updatedAt ? { lastModified: p.updatedAt } : {}) })),
  ];
}
