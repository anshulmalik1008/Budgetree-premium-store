"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Leaf, PackageCheck, Gift } from "lucide-react";
import type { CatalogResult } from "@/lib/store-catalog";
import ProductCard from "./ProductCard";
import StoreFrame from "./StoreFrame";

const banners = [
  { image: "/store/hero-farm.webp", label: "Farm favourites", title: "From the farm to your table", detail: "Explore ghee, herbal teas and pantry essentials from Aryavart Farms.", action: "Shop all products", href: "/shop" },
  { image: "/store/hero-wellness.webp", label: "Herbal wellness", title: "A little goodness every day", detail: "Discover traditional herbal preparations and everyday spices.", action: "Explore wellness", href: "/shop?category=herbal-wellness" },
  { image: "/store/hero-gifting.webp", label: "Gift inspiration", title: "Share the goodness", detail: "Find thoughtful farm pantry picks for someone special.", action: "Explore the collection", href: "/shop" },
];

export default function HomeStore({ catalog }: { catalog: CatalogResult }) {
  const [slide, setSlide] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      if (playing && !reduced.matches) void video.play().catch(() => {});
      else video.pause();
    };
    sync();
    reduced.addEventListener("change", sync);
    return () => { reduced.removeEventListener("change", sync); video.pause(); };
  }, [slide, playing]);
  useEffect(() => {
    if (!playing || hovered || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setSlide(s => (s + 1) % banners.length), 6000);
    return () => window.clearInterval(timer);
  }, [playing, hovered]);
  const banner = banners[slide];
  const shift = (delta: number) => setSlide(s => (s + delta + banners.length) % banners.length);
  return <StoreFrame>
    <main className="store-wrap home-content">
      <section className="hero" aria-label="Featured collections" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setHovered(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setHovered(false); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <video key={banner.image} ref={videoRef} className="hero-image" poster={banner.image} src={banner.image.replace(".webp", ".mp4")} muted loop playsInline preload="metadata" aria-hidden="true"/>
        <div key={banner.title} className="hero-copy">
          <div className="hero-label"><Leaf size={14}/>{banner.label}</div>
          <h1>{banner.title}</h1>
          <p>{banner.detail}</p>
          <Link href={banner.href} className="hero-action">{banner.action}<ArrowRight size={17}/></Link>
        </div>
        <div className="hero-controls">
          <button type="button" aria-label={playing ? "Pause banners" : "Play banners"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={14}/> : <Play size={14}/>}</button>
          <button type="button" aria-label="Previous banner" onClick={() => shift(-1)}><ChevronLeft size={18}/></button>
          <button type="button" aria-label="Next banner" onClick={() => shift(1)}><ChevronRight size={18}/></button>
        </div>
        <div className="hero-dots" aria-label="Choose banner">
          {banners.map((b, i) => <button key={b.title} type="button" aria-label={`Show banner ${i + 1}`} aria-pressed={i === slide} className={i === slide ? "active" : ""} onClick={() => setSlide(i)}/>)}
        </div>
      </section>
      <div className="benefit-strip">
        {[[Leaf, "Farm-inspired essentials"], [PackageCheck, "Track your orders"], [Gift, "Explore the collection"]].map(([Icon, title]) => {
          const BenefitIcon = Icon as typeof Leaf;
          return <div key={String(title)}><BenefitIcon size={21}/><span>{String(title)}</span></div>;
        })}
      </div>
      <section className="section-space">
        <div className="section-heading">
          <div><p className="eyebrow">Explore the store</p><h2>Shop by category</h2></div>
          <Link href="/shop" className="section-link">View all <ArrowRight size={16}/></Link>
        </div>
        <div className="category-grid">
          {catalog.categories.map(c => <Link key={c.slug} href={`/shop?category=${encodeURIComponent(c.slug)}`} className="category-tile">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt="" loading="lazy" onError={e => { if (!e.currentTarget.src.endsWith("/store/category-00.webp")) e.currentTarget.src = "/store/category-00.webp"; }}/>
            <span className="category-label">{c.name}</span>
          </Link>)}
        </div>
      </section>
      <section className="section-space">
        <div className="section-heading">
          <div><p className="eyebrow">Aryavart Farms</p><h2>Popular picks</h2></div>
          <Link href="/shop" className="section-link">Shop all <ArrowRight size={16}/></Link>
        </div>
        {catalog.demo && <p className="notice mb-4">Preview collection · Prices and additional product images are for demonstration.</p>}
        <div className="product-grid">
          {catalog.products.map(p => <ProductCard key={p.id} product={p}/>)}
        </div>
      </section>
    </main>
  </StoreFrame>;
}
