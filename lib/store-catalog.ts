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
  packSize?: string;
};

export const storeCategories: StoreCategory[] = [
  { name: "Desi Ghee", slug: "desi-ghee", image: "/store/category-00.webp" },
  { name: "Superfoods", slug: "superfoods", image: "/store/category-01.webp" },
  { name: "Herbal Teas", slug: "herbal-teas", image: "/store/category-02.webp" },
  { name: "Herbal Wellness", slug: "herbal-wellness", image: "/store/category-03.webp" },
  { name: "Spices", slug: "spices", image: "/store/category-04.webp" },
  { name: "Honey", slug: "honey", image: "/store/category-05.webp" },
];

const demoRows: [string, number, number, string, string, string][] = [
  ["A2 Desi Cow Ghee", 999, 1199, "desi-ghee", "500 g", "A traditional style of desi cow ghee for everyday cooking and serving."],
  ["Moringa Powder", 349, 449, "superfoods", "200 g", "A fine green moringa leaf powder to add to smoothies, drinks or meals."],
  ["Tulsi Herbal Tea", 249, 299, "herbal-teas", "100 g", "A fragrant loose-leaf tulsi infusion for a soothing cup of herbal tea."],
  ["Chyawanprash", 449, 549, "herbal-wellness", "500 g", "A traditional herbal preparation with a rich, fruit-forward taste."],
  ["Turmeric Powder", 199, 249, "spices", "200 g", "Golden turmeric powder for cooking, warm drinks and everyday recipes."],
  ["Farm Honey", 399, 499, "honey", "250 g", "Golden honey to enjoy with breakfast, drinks and desserts."],
];

export const demoProducts: StoreProduct[] = demoRows.map(([name, price, mrp, categorySlug, packSize, description], index) => ({
  id: `demo-${index + 1}`, name, brand: "Aryavart Farms", price, mrp, categorySlug, packSize,
  category: storeCategories.find(c => c.slug === categorySlug)?.name ?? "Herbal Wellness",
  stock: 20, images: [`/store/product-${String(index).padStart(2, "0")}.webp`], description, demo: true,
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
