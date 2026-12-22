"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, ShoppingBag, Check, Image as ImageIcon } from "lucide-react";
import { discountPercent, money, type StoreProduct } from "@/lib/store-catalog";
import { addCart, readSaved, toggleSaved } from "@/lib/store-browser";

export function ProductImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>();
  if (!src || failedSrc === src) return <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-[#eef4e7] text-[#536557] ${className}`}><ImageIcon size={28}/><span className="text-xs">Image unavailable</span></div>;
  // Product URLs may be provided by the configured catalogue.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading="lazy" onError={() => setFailedSrc(src)} />;
}

export function SaveButton({ product }: { product: StoreProduct }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const update = () => setSaved(readSaved().some(p => p.id === product.id));
    update();
    window.addEventListener("store-updated", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("store-updated", update); window.removeEventListener("storage", update); };
  }, [product.id]);
  return <button type="button" className="icon-btn" aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={saved}
    onClick={() => toggleSaved(product)}><Heart size={19} fill={saved ? "#16812f" : "none"} color={saved ? "#16812f" : "currentColor"}/></button>;
}
export default function ProductCard({ product }: { product: StoreProduct }) {
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");
  const discount = discountPercent(product);
  function add() {
    if (!addCart(product)) { setError("Clear the other order type from your bag first."); return; }
    setError("");
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }
  return <article className="product-card">
    <div className="product-photo">
      <Link href={`/product/${product.id}`} className="block h-full w-full" aria-label={`View ${product.name}`}>
        <ProductImage src={product.images[0]} alt={product.name}/>
      </Link>
      {discount > 0 && <span className="product-badge">{discount}% OFF</span>}
      <SaveButton product={product}/>
    </div>
    <div className="p-4">
      <p className="eyebrow !text-[10px]">{product.brand}</p>
      <Link href={`/product/${product.id}`} className="mt-1.5 block min-h-[44px] text-[15px] font-semibold leading-[1.4] hover:text-[#176b32]">{product.name}</Link>
      {product.packSize && <p className="mt-1 text-xs text-[#536557]">{product.packSize}</p>}
      <div className="mt-2 flex flex-wrap items-baseline gap-2"><span className="text-lg font-bold">{money(product.price)}</span>
        {discount > 0 && <span className="text-xs text-[#626b60] line-through">{money(product.mrp)}</span>}
      </div>
      <button type="button" onClick={add} disabled={product.stock <= 0} className="store-btn mt-4 w-full !min-h-[38px] !px-2 !text-xs">
        {added ? <Check size={15}/> : <ShoppingBag size={15}/>} {product.stock <= 0 ? "Out of stock" : added ? "Added to cart" : "Add to cart"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-[#176b32]">{error}</p>}
    </div>
  </article>;
}
