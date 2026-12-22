import { demoCatalog, demoProducts, storeCategories, type CatalogQuery, type CatalogResult, type StoreProduct } from "./store-catalog";
import type { Prisma } from "@prisma/client";

type DatabaseProduct = Prisma.ProductGetPayload<{ include: { category: true; images: true } }>;

function mapProduct(p: DatabaseProduct): StoreProduct {
  const price = Number(p.price);
  const sale = p.salePrice === null ? price : Number(p.salePrice);
  const finalPrice = sale > 0 && sale < price ? sale : price;
  const category = p.category?.name ?? "Uncategorized";
  return {
    id: String(p.id), name: p.name, brand: p.brandName ?? "Budgetree Select",
    category, categorySlug: p.category?.slug ?? "uncategorized",
    price: finalPrice, mrp: Math.max(Number(p.mrp ?? price), price),
    stock: p.stock, description: p.description ?? "A thoughtfully selected product from Budgetree Premium Store.",
    images: p.images.map(i => i.url).filter(Boolean), demo: false,
  };
}

export async function getCatalog(query: CatalogQuery = {}): Promise<CatalogResult> {
  if (!process.env.DATABASE_URL) return demoCatalog(query);
  try {
    const { prisma } = await import("./prisma");
    const active = { status: "ACTIVE" as const };
    const available = await prisma.product.count({ where: active });
    if (!available) return demoCatalog(query);
    const q = query.q?.trim();
    const where: Prisma.ProductWhereInput = {
      ...active,
      ...(query.category ? { category: { slug: query.category } } : {}),
      ...(q ? { OR: [
        { name: { contains: q, mode: "insensitive" } },
        { brandName: { contains: q, mode: "insensitive" } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ] } : {}),
    };
    const limit = Math.max(1, Math.min(query.limit ?? 12, 48));
    const [total, categories] = await Promise.all([
      prisma.product.count({ where }),
      prisma.category.findMany({ where: { active: true, products: { some: active } }, orderBy: { name: "asc" } }),
    ]);
    const page = Math.max(1, Math.min(Math.floor(query.page || 1), Math.max(1, Math.ceil(total / limit))));
    let products: DatabaseProduct[];
    if (["price-low", "price-high", "discount"].includes(query.sort ?? "")) {
      const { Prisma } = await import("@prisma/client");
      const effectivePrice = Prisma.sql`CASE WHEN p."salePrice" > 0 AND p."salePrice" < p.price THEN p."salePrice" ELSE p.price END`;
      const order = query.sort === "price-low" ? Prisma.sql`${effectivePrice} ASC`
        : query.sort === "price-high" ? Prisma.sql`${effectivePrice} DESC`
        : Prisma.sql`(1 - (${effectivePrice}) / NULLIF(GREATEST(COALESCE(p.mrp, p.price), p.price), 0)) DESC NULLS LAST`;
      const matching = await prisma.$queryRaw<{ id: number }[]>(Prisma.sql`
        SELECT p.id FROM "Product" p LEFT JOIN "Category" c ON c.id = p."categoryId"
        WHERE p.status = 'ACTIVE'
        ${query.category ? Prisma.sql`AND c.slug = ${query.category}` : Prisma.empty}
        ${q ? Prisma.sql`AND (p.name ILIKE ${"%" + q + "%"} OR p."brandName" ILIKE ${"%" + q + "%"} OR c.name ILIKE ${"%" + q + "%"})` : Prisma.empty}
        ORDER BY ${order}, p.id DESC LIMIT ${limit} OFFSET ${(page - 1) * limit}
      `);
      const rows = await prisma.product.findMany({
        where: { id: { in: matching.map(p => p.id) }, ...active },
        include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
      });
      const byId = new Map(rows.map(row => [row.id, row]));
      products = matching.flatMap(row => byId.has(row.id) ? [byId.get(row.id)!] : []);
    } else {
      products = await prisma.product.findMany({
        where, orderBy: [{ featured: "desc" }, { id: "desc" }], skip: (page - 1) * limit, take: limit,
        include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
      });
    }
    return {
      products: products.map(mapProduct),
      categories: categories.map(c => ({
        name: c.name, slug: c.slug,
        image: c.image || storeCategories.find(s => s.slug === c.slug)?.image || "/store/category-05.webp",
      })),
      total, page, limit, demo: false,
    };
  } catch (error) {
    console.error("Store catalog unavailable", error);
    return demoCatalog(query);
  }
}

export async function getStoreProduct(id: string): Promise<StoreProduct | null> {
  if (id.startsWith("demo-")) {
    const catalog = await getCatalog({ limit: 1 });
    return catalog.demo ? demoProducts.find(p => p.id === id) ?? null : null;
  }
  const numericId = Number(id);
  if (!process.env.DATABASE_URL || !Number.isSafeInteger(numericId) || numericId < 1) return null;
  try {
    const { prisma } = await import("./prisma");
    const product = await prisma.product.findFirst({
      where: { id: numericId, status: "ACTIVE" },
      include: { category: true, images: { orderBy: { sortOrder: "asc" } } },
    });
    return product ? mapProduct(product) : null;
  } catch (error) {
    console.error("Store product unavailable", error);
    return null;
  }
}
