"use client";

import { useEffect, useState } from "react";
import type { StoreProduct } from "@/lib/store-catalog";
import { readSaved } from "@/lib/store-browser";
import StoreFrame from "@/app/components/StoreFrame";
import ProductCard from "@/app/components/ProductCard";
import { EmptyState } from "@/app/components/CartStore";

export default function WishlistPage() {
  const [saved, setSaved] = useState<StoreProduct[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const update = () => { setSaved(readSaved()); setReady(true); };
    update(); window.addEventListener("store-updated", update); window.addEventListener("storage", update);
    return () => { window.removeEventListener("store-updated", update); window.removeEventListener("storage", update); };
  }, []);
  return <StoreFrame><main className="store-wrap py-8 md:py-12">
    <p className="eyebrow">Saved on this device</p><h1 className="store-serif mt-1 text-4xl md:text-5xl">Your wishlist</h1>
    <div className="mt-7">{!ready ? <p>Loading wishlist…</p> : saved.length ?
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5">{saved.map(p => <ProductCard key={p.id} product={p}/>)}</div> :
      <EmptyState title="No saved products yet" detail="Tap the heart on any product to keep it here."/>}</div>
  </main></StoreFrame>;
}
