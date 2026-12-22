"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import { Search, Heart, UserRound, ShoppingBag, Menu, X, ArrowUpRight, ShieldCheck, PackageCheck } from "lucide-react";
import { readCart, readSaved } from "@/lib/store-browser";
import { storeCategories } from "@/lib/store-catalog";

export function BrandMark() {
  return <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Budgetree Premium Store home">
    <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#191713] text-[#e0c184]">
      <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M16 2 29 9.5v13L16 30 3 22.5v-13L16 2Z" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M11 8h6.5a4.3 4.3 0 0 1 1.5 8.3 4.6 4.6 0 0 1-2 8.7h-6V8Zm3 3v4h3a2 2 0 0 0 0-4h-3Zm0 7v4h3.4a2 2 0 0 0 0-4H14Z" fill="currentColor"/>
      </svg>
    </span>
    <span className="leading-none">
      <span className="block text-[22px] font-bold tracking-[-.065em] text-[#191713]">Budgetree<span className="text-[#a17b3e]">.</span></span>
      <span className="mt-1 block text-[9px] font-bold uppercase tracking-[.24em] text-[#756447]">Premium Store</span>
    </span>
  </Link>;
}

export function StoreHeader({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryKey = pathname + "?" + initialQuery;
  const [searchState, setSearchState] = useState({ key: queryKey, value: initialQuery });
  const query = searchState.key === queryKey ? searchState.value : initialQuery;
  const setQuery = (value: string) => setSearchState({ key: queryKey, value });
  const [cartCount, setCartCount] = useState(0);
  const [savedCount, setSavedCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const update = () => {
      setCartCount(readCart().reduce((n, l) => n + l.quantity, 0));
      setSavedCount(readSaved().length);
    };
    update();
    window.addEventListener("store-updated", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("store-updated", update); window.removeEventListener("storage", update); };
  }, []);
  function search(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = query.trim();
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : "/shop");
    setMenuOpen(false);
  }
  return <>
    <div className="bg-[#191713] px-3 py-2 text-center text-[11px] font-medium tracking-[.08em] text-[#e6cf9f]">
      <span className="inline-flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[#d6b575]" /> Curated premium finds · Budgetree Premium Store</span>
    </div>
    <header className="sticky top-0 z-40 border-b border-[#e2dbce] bg-[#f9f6f0]/95 backdrop-blur-xl">
      <div className="store-wrap flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4 md:flex-nowrap">
        <BrandMark />
        <form onSubmit={search} role="search" className="order-3 flex h-11 w-full items-center gap-2 rounded-xl border border-[#ded5c6] bg-[#fffdf9] px-3 focus-within:border-[#a88449] md:order-none md:mx-auto md:max-w-[540px]">
          <Search size={19} className="shrink-0 text-[#856d45]" />
          <input aria-label="Search products" placeholder="Search products, brands, categories..." value={query} onChange={e => setQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#817a70]" />
          {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={16} /></button>}
          <button type="submit" className="rounded-lg bg-[#1d1a15] px-3 py-1.5 text-xs font-semibold text-[#f6e6c4]">Search</button>
        </form>
        <div className="flex items-center gap-0.5 sm:gap-1">
          <Link href="/account" className="icon-btn store-account-link" aria-label="Account"><UserRound size={20}/></Link>
          <Link href="/wishlist" className="icon-btn" aria-label="Wishlist"><Heart size={20}/>{savedCount > 0 && <Count value={savedCount}/>}</Link>
          <Link href="/cart" className="icon-btn" aria-label="Shopping cart"><ShoppingBag size={20}/>{cartCount > 0 && <Count value={cartCount}/>}</Link>
          <button type="button" className="icon-btn store-menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
        </div>
      </div>
      <nav className="hidden border-t border-[#e9e2d6] md:block" aria-label="Store navigation">
        <div className="store-wrap flex items-center gap-7 overflow-x-auto">
          <Link className={`store-nav-link ${pathname === "/" ? "active" : ""}`} href="/">Home</Link>
          <Link className={`store-nav-link ${pathname === "/shop" ? "active" : ""}`} href="/shop">Shop all</Link>
          {storeCategories.map(c => <Link className="store-nav-link" key={c.slug} href={`/shop?q=${encodeURIComponent(c.name)}`}>{c.name}</Link>)}
          <Link className="store-nav-link ml-auto" href="/track-order">Track order</Link>
        </div>
      </nav>
      {menuOpen && <nav aria-label="Mobile store navigation" className="store-wrap grid grid-cols-2 gap-2 border-t border-[#e2dbce] py-3 md:hidden">
        {[["Home", "/"], ["Shop all", "/shop"], ...storeCategories.map(c => [c.name, `/shop?q=${encodeURIComponent(c.name)}`]), ["Account", "/account"], ["Track order", "/track-order"]].map(([name, href]) =>
          <Link key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-lg bg-[#eee8dc] px-3 py-2 text-sm">{name}</Link>)}
      </nav>}
    </header>
  </>;
}
function Count({ value }: { value: number }) {
  return <span className="absolute right-0 top-0 grid min-h-4 min-w-4 place-items-center rounded-full bg-[#a27b3a] px-1 text-[9px] font-bold text-white">{value > 99 ? "99+" : value}</span>;
}
export function StoreFooter() {
  return <footer className="store-footer">
    <div className="store-wrap grid gap-9 py-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
      <div>
        <div className="store-serif text-3xl text-[#f4dfb3]">Budgetree Premium Store</div>
        <p className="mt-3 max-w-md text-sm leading-6 text-[#c3b9a8]">A curated destination for premium products, thoughtful gifts and everyday essentials.</p>
      </div>
      <div><h2 className="eyebrow !text-[#d6b575]">Explore</h2><div className="mt-3 grid gap-2 text-sm text-[#d7cebf]">
        <Link href="/shop">Shop all</Link><Link href="/wishlist">Wishlist</Link><Link href="/shop?q=gifting">Gifting</Link>
      </div></div>
      <div><h2 className="eyebrow !text-[#d6b575]">Customer care</h2><div className="mt-3 grid gap-2 text-sm text-[#d7cebf]">
        <Link href="/account">My account</Link><Link href="/track-order">Track order</Link><Link href="/info/help">Help centre</Link><Link href="/info/about">About the store</Link>
      </div></div>
    </div>
    <div className="border-t border-white/10"><div className="store-wrap flex flex-wrap justify-between gap-2 py-4 text-xs text-[#a99e8d]">
      <span>© Budgetree Premium Store</span><span>Designed for thoughtful shopping</span>
    </div></div>
  </footer>;
}
export default function StoreFrame({ children, initialQuery }: { children: ReactNode; initialQuery?: string }) {
  return <div className="min-h-screen"><StoreHeader initialQuery={initialQuery}/>{children}<StoreFooter/></div>;
}
export function StoreBenefits() {
  return <div className="grid gap-3 sm:grid-cols-2">
    <div className="flex items-center gap-3"><ShieldCheck size={22} className="text-[#94713b]"/><span className="text-sm font-medium">Curated collection</span></div>
    <div className="flex items-center gap-3"><PackageCheck size={22} className="text-[#94713b]"/><span className="text-sm font-medium">Order tracking</span></div>
  </div>;
}
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#785725] hover:underline">{children}<ArrowUpRight size={16}/></Link>;
}
