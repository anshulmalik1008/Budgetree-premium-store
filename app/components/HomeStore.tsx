"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Truck, ShieldCheck, Gift } from "lucide-react";
import type { CatalogResult } from "@/lib/store-catalog";
import ProductCard from "./ProductCard";
import StoreFrame from "./StoreFrame";

const banners = [
  { image: "/store/hero-audio.webp", label: "The premium edit", title: "Elevate your everyday.", detail: "Discover thoughtfully curated tech, lifestyle and gifting essentials.", action: "Explore the collection", href: "/shop" },
  { image: "/store/hero-style.webp", label: "Style collection", title: "Style in every detail.", detail: "Explore refined fashion and travel pieces for wherever life takes you.", action: "Shop fashion", href: "/shop?q=fashion" },
  { image: "/store/hero-gifting.webp", label: "The gifting edit", title: "Make it memorable.", detail: "Discover elegant picks for celebrations, milestones and thoughtful gifts.", action: "Explore gifting", href: "/shop?q=gifting" },
];

export default function HomeStore({ catalog }: { catalog: CatalogResult }) {
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (!playing || hovered || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setSlide(s => (s + 1) % banners.length), 6000);
    return () => window.clearInterval(timer);
  }, [playing, hovered]);
  const banner = banners[slide];
  const shift = (delta: number) => setSlide(s => (s + delta + banners.length) % banners.length);
  return <StoreFrame>
    <main className="store-wrap pt-5 md:pt-7">
      <section className="hero" aria-label="Featured collections" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setHovered(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={banner.image} src={banner.image} className="hero-image" alt="" fetchPriority="high"/>
        <div key={banner.title} className="hero-copy">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#d6b575]/45 bg-[#17130e]/50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-[#e7c98e]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d6b575]"/>{banner.label}
          </div>
          <h1 className="store-serif max-w-[600px] text-[clamp(40px,5.1vw,82px)] leading-[.98]">{banner.title}</h1>
          <p className="mt-4 max-w-[380px] text-sm leading-6 text-[#e0d6c6] md:text-base">{banner.detail}</p>
          <Link href={banner.href} className="store-btn gold mt-6">{banner.action}<ArrowRight size={17}/></Link>
          <div className="hero-dots" aria-label="Choose banner">
            {banners.map((b, i) => <button key={b.title} type="button" aria-label={`Show banner ${i + 1}`} aria-pressed={i === slide} className={i === slide ? "active" : ""} onClick={() => setSlide(i)}/>)}
          </div>
        </div>
        <div className="hero-controls">
          <button type="button" aria-label={playing ? "Pause banners" : "Play banners"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={14}/> : <Play size={14}/>}</button>
          <button type="button" aria-label="Previous banner" onClick={() => shift(-1)}><ChevronLeft size={18}/></button>
          <button type="button" aria-label="Next banner" onClick={() => shift(1)}><ChevronRight size={18}/></button>
        </div>
      </section>
      <div className="mt-4 grid gap-3 rounded-xl border border-[#e2d9ca] bg-[#f0e9dc] px-5 py-4 sm:grid-cols-3">
        {[
          [ShieldCheck, "Curated selection", "Thoughtfully chosen products"],
          [Truck, "Order visibility", "Track your order online"],
          [Gift, "Gift-ready finds", "Ideas for every occasion"],
        ].map(([Icon, title, detail]) => {
          const BenefitIcon = Icon as typeof ShieldCheck;
          return <div key={String(title)} className="flex items-center gap-3 sm:justify-center">
            <BenefitIcon size={23} strokeWidth={1.6} className="text-[#876735]"/>
            <div><p className="text-sm font-semibold">{String(title)}</p><p className="text-xs text-[#746b5d]">{String(detail)}</p></div>
          </div>;
        })}
      </div>
      <section className="section-space">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div><p className="eyebrow">Explore the store</p><h2 className="store-serif mt-1 text-3xl md:text-4xl">Shop by category</h2></div>
          <Link href="/shop" className="hidden items-center gap-2 text-sm font-semibold text-[#785725] sm:inline-flex">View all <ArrowUpRight size={16}/></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {catalog.categories.slice(0, 6).map(c => <Link key={c.slug} href={`/shop?category=${encodeURIComponent(c.slug)}`} className="category-tile">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt="" loading="lazy" onError={e => { e.currentTarget.src = "/store/category-05.webp"; }}/>
            <span className="category-label">{c.name}<ArrowUpRight size={16}/></span>
          </Link>)}
        </div>
      </section>
      <section className="section-space">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div><p className="eyebrow">Curated for you</p><h2 className="store-serif mt-1 text-3xl md:text-4xl">Featured finds</h2></div>
          <Link href="/shop" className="store-btn outline !min-h-[38px] !px-3 !text-xs">Shop all <ArrowRight size={15}/></Link>
        </div>
        {catalog.demo && <p className="notice mb-4">Preview collection · Sample products and prices are shown for demonstration.</p>}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5">
          {catalog.products.map(p => <ProductCard key={p.id} product={p}/>)}
        </div>
      </section>
      <section className="mt-12 overflow-hidden rounded-2xl bg-[#211c15] text-[#f9edda] md:flex">
        <div className="flex flex-1 flex-col items-start justify-center p-7 md:p-12">
          <p className="eyebrow !text-[#d6b575]">The gifting edit</p>
          <h2 className="store-serif mt-2 text-4xl md:text-5xl">A thoughtful gift, every time.</h2>
          <Link href="/shop?q=gifting" className="store-btn gold mt-6">Explore gifts <ArrowRight size={16}/></Link>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/store/hero-gifting.webp" alt="Luxury gift boxes" className="h-48 w-full object-cover object-right md:h-auto md:w-1/2" loading="lazy"/>
      </section>
    </main>
  </StoreFrame>;
}
