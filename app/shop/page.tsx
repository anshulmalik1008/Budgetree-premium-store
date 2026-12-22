import Link from "next/link";
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import StoreFrame from "@/app/components/StoreFrame";
import ProductCard from "@/app/components/ProductCard";
import { getCatalog } from "@/lib/store-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Shop" };

type SearchParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => Array.isArray(v) ? v[0] ?? "" : v ?? "";
export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const q = one(params.q).trim().slice(0, 120);
  const category = one(params.category);
  const sort = one(params.sort) || "featured";
  const page = Number(one(params.page)) || 1;
  const catalog = await getCatalog({ q, category, sort, page, limit: 12 });
  const pages = Math.max(1, Math.ceil(catalog.total / catalog.limit));
  function url(changes: Record<string, string>) {
    const values = { q, category, sort: sort === "featured" ? "" : sort, page: "", ...changes };
    const query = new URLSearchParams(Object.entries(values).filter(([, v]) => v));
    return `/shop${query.size ? `?${query}` : ""}`;
  }
  const name = catalog.categories.find(c => c.slug === category)?.name;
  return <StoreFrame initialQuery={q}>
    <main className="store-wrap py-7 md:py-10">
      <div className="mb-5 text-xs text-[#536557]"><Link href="/">Home</Link> / <span>Shop</span>{name && ` / ${name}`}</div>
      <p className="eyebrow">The collection</p>
      <h1 className="store-serif mt-1 text-4xl md:text-6xl">{q ? `Results for “${q}”` : name || "Shop all products"}</h1>
      <p className="mt-3 text-sm text-[#536557]">{catalog.total} {catalog.total === 1 ? "product" : "products"} found</p>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="Filter by category">
        <Link href={url({ category: "" })} className={`store-btn !min-h-[36px] !whitespace-nowrap !rounded-full !px-4 !text-xs ${category ? "outline" : ""}`}>All categories</Link>
        {catalog.categories.map(c => <Link key={c.slug} href={url({ category: c.slug })} className={`store-btn !min-h-[36px] !whitespace-nowrap !rounded-full !px-4 !text-xs ${category === c.slug ? "" : "outline"}`}>{c.name}</Link>)}
      </div>
      <form method="get" action="/shop" className="my-5 flex flex-wrap items-center justify-between gap-3 border-y border-[#dce6d5] py-3">
        {q && <input type="hidden" name="q" value={q}/>}
        {category && <input type="hidden" name="category" value={category}/>}
        <label className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal size={17}/> Sort
          <select name="sort" defaultValue={sort} className="rounded-lg border border-[#cbdcc7] bg-[#ffffff] px-3 py-2 text-sm">
            <option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="discount">Discount</option>
          </select>
        </label>
        <button className="store-btn outline !min-h-[36px] !text-xs" type="submit">Apply sort</button>
      </form>
      {catalog.demo && <p className="notice mb-4">Preview collection · Sample products and prices are shown for demonstration.</p>}
      {catalog.products.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
        {catalog.products.map(p => <ProductCard key={p.id} product={p}/>)}
      </div> : <div className="surface grid justify-items-center gap-3 px-6 py-16 text-center">
        <Search size={32} className="text-[#176b32]"/><h2 className="text-xl font-semibold">No matching products</h2>
        <p className="text-sm text-[#536557]">Try another search or clear the filters.</p>
        <Link href="/shop" className="store-btn">View all products</Link>
      </div>}
      {pages > 1 && <nav aria-label="Product pages" className="mt-8 flex items-center justify-center gap-4">
        {catalog.page > 1 && <Link href={url({ page: String(catalog.page - 1) })} className="store-btn outline"><ArrowLeft size={16}/> Previous</Link>}
        <span className="text-sm">Page {catalog.page} of {pages}</span>
        {catalog.page < pages && <Link href={url({ page: String(catalog.page + 1) })} className="store-btn outline">Next <ArrowRight size={16}/></Link>}
      </nav>}
    </main>
  </StoreFrame>;
}
