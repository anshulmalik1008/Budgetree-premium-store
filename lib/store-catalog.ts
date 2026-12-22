export type StoreCategory = { name: string; slug: string; image: string };
export type StoreProduct = {
  id: string;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  price: number;
  mrp: number;
  stock: number;
  images: string[];
  description: string;
  demo: boolean;
};

export const storeCategories: StoreCategory[] = [
  { name: "Electronics", slug: "electronics", image: "/store/category-00.webp" },
  { name: "Fashion", slug: "fashion", image: "/store/category-01.webp" },
  { name: "Beauty", slug: "beauty", image: "/store/category-02.webp" },
  { name: "Home & Living", slug: "home-living", image: "/store/category-03.webp" },
  { name: "Travel", slug: "travel", image: "/store/category-04.webp" },
  { name: "Gifting", slug: "gifting", image: "/store/category-05.webp" },
];

const demoRows: [string, string, number, number, string][] = [
  ["Studio Wireless Headphones", "Aural Studio", 7499, 9999, "electronics"],
  ["Heritage Leather Watch", "Maison Time", 5499, 6999, "fashion"],
  ["Cloud Knit Sneakers", "Northline", 3999, 5299, "fashion"],
  ["Signature Travel Duffel", "Atelier Carry", 6499, 8499, "travel"],
  ["Noir Eau de Parfum", "Maison Noir", 2999, 3999, "beauty"],
  ["Mirrorless Creator Camera", "Frame Studio", 38999, 44999, "electronics"],
  ["Pocket Bluetooth Speaker", "Aural Studio", 2999, 3999, "electronics"],
  ["Classic Leather Wallet", "Atelier Carry", 1799, 2499, "gifting"],
  ["Barista Espresso Machine", "Casa Brew", 12999, 15999, "home-living"],
  ["Champagne Desk Lamp", "Casa Form", 3499, 4499, "home-living"],
  ["Luxe Wireless Headphones", "Aural Studio", 5999, 7999, "electronics"],
  ["Insulated Travel Tumbler", "Northline", 1299, 1799, "travel"],
];

export const demoProducts: StoreProduct[] = demoRows.map(([name, brand, price, mrp, categorySlug], index) => ({
  id: `demo-${index + 1}`,
  name, brand, price, mrp, categorySlug,
  category: storeCategories.find(c => c.slug === categorySlug)?.name ?? "Gifting",
  stock: 20,
  images: [`/store/product-${String(index).padStart(2, "0")}.webp`],
  description: `${name} brings thoughtful design and everyday utility together. Explore this curated sample from the Budgetree Premium Store collection.`,
  demo: true,
}));

export const money = (value: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0,
}).format(value);

export function discountPercent(product: StoreProduct) {
  return product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;
}

export type CatalogQuery = { q?: string; category?: string; sort?: string; page?: number; limit?: number };
export type CatalogResult = {
  products: StoreProduct[];
  categories: StoreCategory[];
  total: number;
  page: number;
  limit: number;
  demo: boolean;
};

export function demoCatalog(query: CatalogQuery = {}): CatalogResult {
  const q = (query.q ?? "").trim().toLowerCase();
  let products = demoProducts.filter(p =>
    (!query.category || p.categorySlug === query.category) &&
    (!q || [p.name, p.brand, p.category].some(v => v.toLowerCase().includes(q)))
  );
  if (query.sort === "price-low") products = [...products].sort((a, b) => a.price - b.price);
  if (query.sort === "price-high") products = [...products].sort((a, b) => b.price - a.price);
  if (query.sort === "discount") products = [...products].sort((a, b) => discountPercent(b) - discountPercent(a));
  const total = products.length;
  const limit = Math.max(1, Math.min(query.limit ?? 12, 48));
  const page = Math.max(1, Math.min(Math.floor(query.page || 1), Math.max(1, Math.ceil(total / limit))));
  return { products: products.slice((page - 1) * limit, page * limit), categories: storeCategories, total, page, limit, demo: true };
}
