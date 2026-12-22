"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import { Search, Heart, UserRound, ShoppingBag, Menu, X, ArrowUpRight, PackageCheck, Leaf } from "lucide-react";
import { readCart, readSaved } from "@/lib/store-browser";
import { storeCategories } from "@/lib/store-catalog";

export function BrandMark() {
  return <Link href="/" className="brand-mark" aria-label="Aryavart Farms home">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/store/arya-logo.webp" alt="" width="58" height="58"/>
    <span><strong>Aryavart Farms</strong><small>Farm store</small></span>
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
    <div className="announcement"><Leaf size={14}/> Welcome to the Aryavart Farms store</div>
    <header className="store-header">
      <div className="store-wrap header-row">
        <BrandMark/>
        <form onSubmit={search} role="search" className="store-search">
          <Search size={21}/>
          <input aria-label="Search products" placeholder="Search ghee, tea, herbs and more" value={query} onChange={e => setQuery(e.target.value)}/>
          {query && <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={17}/></button>}
          <button type="submit" className="search-submit">Search</button>
        </form>
        <div className="header-actions">
          <Link href="/account" className="icon-btn account-action" aria-label="Account"><UserRound size={21}/></Link>
          <Link href="/wishlist" className="icon-btn" aria-label="Wishlist"><Heart size={21}/>{savedCount > 0 && <Count value={savedCount}/>}</Link>
          <Link href="/cart" className="cart-link" aria-label="Shopping cart"><ShoppingBag size={20}/><span>Cart</span><b>{cartCount}</b></Link>
          <button type="button" className="icon-btn store-menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
        </div>
      </div>
      <nav className="desktop-nav" aria-label="Store navigation">
        <div className="store-wrap nav-row">
          <Link className={`store-nav-link ${pathname === "/" ? "active" : ""}`} href="/">Home</Link>
          <Link className={`store-nav-link ${pathname === "/shop" ? "active" : ""}`} href="/shop">Shop all</Link>
          {storeCategories.map(c => <Link className="store-nav-link" key={c.slug} href={`/shop?category=${c.slug}`}>{c.name}</Link>)}
          <Link className="store-nav-link track-nav" href="/track-order">Track order</Link>
        </div>
      </nav>
      {menuOpen && <nav aria-label="Mobile store navigation" className="mobile-nav store-wrap">
        {[["Home", "/"], ["Shop all", "/shop"], ...storeCategories.map(c => [c.name, `/shop?category=${c.slug}`]), ["Account", "/account"], ["Track order", "/track-order"]].map(([name, href]) =>
          <Link key={href} href={href} onClick={() => setMenuOpen(false)}>{name}</Link>)}
      </nav>}
    </header>
  </>;
}

function Count({ value }: { value: number }) {
  return <span className="count-badge">{value > 99 ? "99+" : value}</span>;
}

export function StoreFooter() {
  return <footer className="store-footer">
    <div className="store-wrap grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
      <div><h2 className="text-2xl font-bold">Aryavart Farms</h2>
        <p className="mt-3 max-w-md text-sm leading-6">Explore our collection of farm-inspired pantry and herbal wellness products.</p></div>
      <div><h2 className="footer-title">Shop</h2><div className="mt-3 grid gap-2 text-sm"><Link href="/shop">All products</Link><Link href="/shop?category=desi-ghee">Desi Ghee</Link><Link href="/shop?category=herbal-teas">Herbal Teas</Link><Link href="/wishlist">Wishlist</Link></div></div>
      <div><h2 className="footer-title">Customer care</h2><div className="mt-3 grid gap-2 text-sm"><Link href="/account">My account</Link><Link href="/track-order">Track order</Link><Link href="/info/help">Help centre</Link><Link href="/info/about">About the store</Link></div></div>
    </div>
    <div className="border-t border-white/20"><div className="store-wrap py-4 text-xs">© Aryavart Farms</div></div>
  </footer>;
}

export default function StoreFrame({ children, initialQuery }: { children: ReactNode; initialQuery?: string }) {
  return <div className="min-h-screen"><StoreHeader initialQuery={initialQuery}/>{children}<StoreFooter/></div>;
}
export function StoreBenefits() {
  return <div className="grid gap-3 sm:grid-cols-2">
    <div className="flex items-center gap-3"><Leaf size={22}/><span className="text-sm font-medium">Farm-inspired selection</span></div>
    <div className="flex items-center gap-3"><PackageCheck size={22}/><span className="text-sm font-medium">Order tracking</span></div>
  </div>;
}
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176b32] hover:underline">{children}<ArrowUpRight size={16}/></Link>;
}
