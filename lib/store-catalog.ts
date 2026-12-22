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
  searchTerms?: string;
};

export const storeCategories: StoreCategory[] = [
  { name: "Desi Ghee", slug: "desi-ghee", image: "/store/product-00.webp" },
  { name: "Ghani Oils", slug: "ghani-oils", image: "/store/catalog/oil-0.webp" },
  { name: "Herbal Teas", slug: "herbal-teas", image: "/store/catalog/herb-0.webp" },
  { name: "Herbal Wellness", slug: "herbal-wellness", image: "/store/product-03.webp" },
  { name: "Spices", slug: "spices", image: "/store/catalog/oil-4.webp" },
  { name: "Superfoods", slug: "superfoods", image: "/store/product-01.webp" },
  { name: "Natural Soaps", slug: "natural-soaps", image: "/store/catalog/care-0.webp" },
  { name: "Honey & Jaggery", slug: "honey-jaggery", image: "/store/product-05.webp" },
];

type DemoRow = [name: string, price: number, mrp: number, category: string, size: string, image: string, aliases: string];
const rows: DemoRow[] = [
  ["A2 Desi Cow Ghee", 999, 1199, "desi-ghee", "500 g", "/store/product-00.webp", "घी देसी गाय ghee"],
  ["Moringa Powder", 349, 449, "superfoods", "200 g", "/store/product-01.webp", "मोरिंगा सहजन drumstick"],
  ["Tulsi Herbal Tea", 249, 299, "herbal-teas", "100 g", "/store/product-02.webp", "तुलसी चाय chai"],
  ["Chyawanprash", 449, 549, "herbal-wellness", "500 g", "/store/product-03.webp", "च्यवनप्राश चवनप्राश chyavanprash"],
  ["Turmeric Powder", 199, 249, "spices", "200 g", "/store/catalog/oil-4.webp", "हल्दी haldi turmeric"],
  ["Farm Honey", 399, 499, "honey-jaggery", "250 g", "/store/product-05.webp", "शहद shahad honey"],
  ["Kachi Ghani Mustard Oil", 299, 349, "ghani-oils", "1 L", "/store/catalog/oil-0.webp", "कच्ची घानी सरसों तेल mustard sarson"],
  ["Wood Pressed Coconut Oil", 399, 459, "ghani-oils", "500 ml", "/store/catalog/oil-1.webp", "नारियल तेल coconut nariyal"],
  ["Wood Pressed Sesame Oil", 349, 399, "ghani-oils", "500 ml", "/store/catalog/oil-2.webp", "तिल तेल til sesame"],
  ["Wood Pressed Groundnut Oil", 329, 389, "ghani-oils", "1 L", "/store/catalog/oil-3.webp", "मूंगफली तेल peanut groundnut"],
  ["Cumin Seeds", 149, 189, "spices", "200 g", "/store/catalog/oil-5.webp", "जीरा jeera cumin"],
  ["Tulsi Green Tea", 249, 299, "herbal-teas", "100 g", "/store/catalog/herb-0.webp", "तुलसी ग्रीन टी green tea chai"],
  ["Tulsi Ginger Tea", 259, 309, "herbal-teas", "100 g", "/store/catalog/herb-1.webp", "तुलसी अदरक चाय ginger chai"],
  ["Tulsi Lemon Tea", 259, 309, "herbal-teas", "100 g", "/store/catalog/herb-2.webp", "तुलसी नींबू चाय lemon chai"],
  ["Amla Powder", 199, 249, "herbal-wellness", "200 g", "/store/catalog/herb-3.webp", "आंवला amla amalaki"],
  ["Triphala Powder", 219, 269, "herbal-wellness", "200 g", "/store/catalog/herb-4.webp", "त्रिफला triphala"],
  ["Ashwagandha Powder", 299, 369, "herbal-wellness", "200 g", "/store/catalog/herb-5.webp", "अश्वगंधा ashwagandha"],
  ["Neem Soap", 99, 129, "natural-soaps", "100 g", "/store/catalog/care-0.webp", "नीम साबुन soap"],
  ["Turmeric Soap", 109, 139, "natural-soaps", "100 g", "/store/catalog/care-1.webp", "हल्दी साबुन haldi soap"],
  ["Sandalwood Soap", 119, 149, "natural-soaps", "100 g", "/store/catalog/care-2.webp", "चंदन साबुन chandan soap"],
  ["Aloe Vera Soap", 99, 129, "natural-soaps", "100 g", "/store/catalog/care-3.webp", "एलोवेरा साबुन soap"],
  ["Jaggery", 129, 159, "honey-jaggery", "500 g", "/store/catalog/care-4.webp", "गुड़ gur gud jaggery"],
  ["Flax Seeds", 179, 219, "superfoods", "250 g", "/store/catalog/care-5.webp", "अलसी alsi flax seeds"],
];

const featuredOrder = ["A2 Desi Cow Ghee", "Moringa Powder", "Tulsi Herbal Tea", "Chyawanprash", "Turmeric Powder", "Farm Honey", "Kachi Ghani Mustard Oil", "Neem Soap", "Tulsi Green Tea", "Turmeric Soap", "Wood Pressed Coconut Oil", "Amla Powder"];
export const demoProducts: StoreProduct[] = rows.map(([name, price, mrp, categorySlug, packSize, image, aliases]) => ({
  id: `demo-v3-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  name, brand: "Aryavart Farms", price, mrp, categorySlug, packSize,
  category: storeCategories.find(c => c.slug === categorySlug)?.name ?? "Herbal Wellness",
  stock: 20, images: [image], description: `${name} from the Aryavart Farms preview collection.`,
  demo: true,
  searchTerms: aliases,
})).sort((a, b) => {
  const rank = (name: string) => { const index = featuredOrder.indexOf(name); return index < 0 ? featuredOrder.length : index; };
  return rank(a.name) - rank(b.name);
});

const translations: Record<string, string> = {
  "टी": "tea", "टर्मरी": "turmeric", "termary": "turmeric", "turmery": "turmeric", "टर्मरीघानी": "turmeric ghani", "जवाजौनपरा": "chyawanprash",
  "चवनप्राश": "chyawanprash", "च्यवनप्राश": "chyawanprash", "हल्दी": "turmeric",
  "तुलसी": "tulsi", "चाय": "tea", "घानी": "ghani", "तेल": "oil", "घी": "ghee",
  "साबुन": "soap", "मोरिंगा": "moringa", "शहद": "honey", "जीरा": "cumin",
  "haldi": "turmeric", "chai": "tea", "sarson": "mustard", "gud": "jaggery",
};
export function normalizeSearchQuery(value: string) {
  return value.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim().split(/\s+/)
    .map(word => translations[word] ?? word).join(" ");
}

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
  const terms = normalizeSearchQuery(query.q ?? "").split(" ").filter(Boolean);
  let products = demoProducts.filter(p => {
    const text = normalizeSearchQuery([p.name, p.brand, p.category, p.categorySlug, p.searchTerms ?? ""].join(" "));
    return (!query.category || p.categorySlug === query.category) && terms.every(term => text.includes(term));
  });
  if (query.sort === "price-low") products = [...products].sort((a, b) => a.price - b.price);
  if (query.sort === "price-high") products = [...products].sort((a, b) => b.price - a.price);
  if (query.sort === "discount") products = [...products].sort((a, b) => discountPercent(b) - discountPercent(a));
  const total = products.length;
  const limit = Math.max(1, Math.min(query.limit ?? 12, 48));
  const page = Math.max(1, Math.min(Math.floor(query.page || 1), Math.max(1, Math.ceil(total / limit))));
  return { products: products.slice((page - 1) * limit, page * limit), categories: storeCategories, total, page, limit, demo: true };
}
