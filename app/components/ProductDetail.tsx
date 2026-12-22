"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Check, Truck, ShieldCheck } from "lucide-react";
import type { StoreProduct } from "@/lib/store-catalog";
import { money, discountPercent } from "@/lib/store-catalog";
import { addCart } from "@/lib/store-browser";
import StoreFrame from "./StoreFrame";
import { ProductImage, SaveButton } from "./ProductCard";

export default function ProductDetail({ product }: { product: StoreProduct }) {
  const [photo, setPhoto] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  function add(go = false) {
    const ok = addCart(product, quantity);
    if (!ok) { setError("Your cart contains a different order type. Please finish or clear it first."); return; }
    setError(""); setAdded(true);
    if (go) router.push("/checkout");
    else window.setTimeout(() => setAdded(false), 1800);
  }
  return <StoreFrame><main className="store-wrap py-7 md:py-10">
    <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#536557]"><Link href="/">Home</Link> / <Link href="/shop">Shop</Link> / <Link href={`/shop?category=${encodeURIComponent(product.categorySlug)}`}>{product.category}</Link> / <span>{product.name}</span></div>
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      <div>
        <div className="aspect-square overflow-hidden rounded-2xl bg-[#eef4e7]"><ProductImage src={product.images[photo]} alt={product.name} className="h-full w-full object-cover"/></div>
        {product.images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">
          {product.images.map((src, i) => <button key={src + i} type="button" aria-label={`View image ${i + 1}`} aria-pressed={photo === i} onClick={() => setPhoto(i)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${photo === i ? "border-[#16812f]" : "border-transparent"}`}><ProductImage src={src} alt="" className="h-full w-full object-cover"/></button>)}
        </div>}
      </div>
      <div className="py-2">
        <p className="eyebrow">{product.brand} · {product.category}</p>
        <h1 className="store-serif mt-3 text-4xl leading-tight md:text-5xl">{product.name}</h1>
        {product.packSize && <p className="mt-2 text-sm text-[#536557]">{product.packSize}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3"><span className="text-3xl font-bold">{money(product.price)}</span>
          {discountPercent(product) > 0 && <><span className="text-[#536557] line-through">{money(product.mrp)}</span><span className="rounded-md bg-[#e6f4df] px-2 py-1 text-xs font-bold text-[#176b32]">{discountPercent(product)}% OFF</span></>}
        </div>
        {product.demo && <p className="notice mt-5">Sample product for store preview.</p>}
        <p className="mt-6 leading-7 text-[#536557]">{product.description}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-lg border border-[#cbdcc7] bg-[#ffffff]">
            <button type="button" aria-label="Decrease quantity" className="icon-btn" disabled={quantity <= 1} onClick={() => setQuantity(q => q - 1)}><Minus size={16}/></button>
            <span className="min-w-7 text-center text-sm font-semibold">{quantity}</span>
            <button type="button" aria-label="Increase quantity" className="icon-btn" disabled={quantity >= product.stock} onClick={() => setQuantity(q => q + 1)}><Plus size={16}/></button>
          </div>
          <button type="button" className="store-btn flex-1" disabled={product.stock <= 0} onClick={() => add()}>{added ? <Check size={18}/> : <ShoppingBag size={18}/>} {product.stock <= 0 ? "Out of stock" : added ? "Added to cart" : "Add to cart"}</button>
          <div className="rounded-full border border-[#cbdcc7]"><SaveButton product={product}/></div>
        </div>
        <button type="button" className="store-btn gold mt-3 w-full" disabled={product.stock <= 0} onClick={() => add(true)}>Buy now <ArrowRight size={17}/></button>
        {error && <p role="alert" className="notice mt-3">{error}</p>}
        <div className="mt-8 grid gap-4 border-t border-[#dce6d5] pt-5 sm:grid-cols-2">
          <div className="flex items-center gap-3 text-sm"><Truck className="text-[#176b32]" size={21}/> Order tracking available</div>
          <div className="flex items-center gap-3 text-sm"><ShieldCheck className="text-[#176b32]" size={21}/> Curated collection</div>
        </div>
        <Link href="/shop" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#176b32]"><ArrowLeft size={16}/> Back to shop</Link>
      </div>
    </div>
  </main></StoreFrame>;
}
