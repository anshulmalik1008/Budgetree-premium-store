"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { readCart, setQuantity, type CartLine } from "@/lib/store-browser";
import { money } from "@/lib/store-catalog";
import StoreFrame from "./StoreFrame";
import { ProductImage } from "./ProductCard";

export function useStoreCart() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const update = () => { setCart(readCart()); setReady(true); };
    update();
    window.addEventListener("store-updated", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("store-updated", update); window.removeEventListener("storage", update); };
  }, []);
  return { cart, ready, total: cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0) };
}

export function EmptyState({ title, detail, href = "/shop", action = "Explore the shop" }: { title: string; detail: string; href?: string; action?: string }) {
  return <div className="surface grid justify-items-center gap-3 px-6 py-16 text-center">
    <ShoppingBag size={34} className="text-[#98743b]"/>
    <h2 className="store-serif text-3xl">{title}</h2><p className="max-w-md text-sm text-[#6e6961]">{detail}</p>
    <Link href={href} className="store-btn mt-2">{action} <ArrowRight size={16}/></Link>
  </div>;
}
export default function CartStore() {
  const { cart, ready, total } = useStoreCart();
  return <StoreFrame><main className="store-wrap py-8 md:py-12">
    <p className="eyebrow">Your selection</p><h1 className="store-serif mt-1 text-4xl md:text-5xl">Shopping bag</h1>
    <div className="mt-7">
      {!ready ? <p className="text-sm text-[#6e6961]">Loading your bag…</p> : !cart.length ? <EmptyState title="Your bag is empty" detail="Discover the collection and add your favourite finds."/> :
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
          <div className="surface divide-y divide-[#e5dfd4]">
            {cart.map(({ product, quantity }) => <article key={product.id} className="flex gap-4 p-4 md:p-5">
              <Link href={`/product/${product.id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl md:h-32 md:w-32"><ProductImage src={product.images[0]} alt={product.name} className="h-full w-full object-cover"/></Link>
              <div className="min-w-0 flex-1">
                <p className="eyebrow !text-[10px]">{product.brand}</p>
                <Link href={`/product/${product.id}`} className="mt-1 block font-semibold">{product.name}</Link>
                <p className="mt-1 font-bold">{money(product.price)}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="flex items-center rounded-lg border border-[#ded5c6]">
                    <button type="button" className="icon-btn !h-8 !w-8" aria-label="Decrease quantity" onClick={() => setQuantity(product.id, quantity - 1)}><Minus size={14}/></button>
                    <span className="min-w-6 text-center text-sm">{quantity}</span>
                    <button type="button" className="icon-btn !h-8 !w-8" disabled={quantity >= product.stock} aria-label="Increase quantity" onClick={() => setQuantity(product.id, quantity + 1)}><Plus size={14}/></button>
                  </div>
                  <button type="button" className="inline-flex items-center gap-1 text-xs text-[#775c35] hover:underline" onClick={() => setQuantity(product.id, 0)}><Trash2 size={14}/> Remove</button>
                </div>
              </div>
            </article>)}
          </div>
          <aside className="surface p-6">
            <h2 className="store-serif text-2xl">Order summary</h2>
            <div className="mt-5 flex justify-between text-sm"><span>Subtotal</span><span>{money(total)}</span></div>
            <div className="mt-3 flex justify-between text-sm"><span>Shipping</span><span>Free</span></div>
            <div className="mt-4 flex justify-between border-t border-[#e5dfd4] pt-4 font-bold"><span>Total</span><span>{money(total)}</span></div>
            <Link href="/checkout" className="store-btn gold mt-5 w-full">Continue to checkout <ArrowRight size={16}/></Link>
            <Link href="/shop" className="mt-4 block text-center text-sm text-[#785725]">Continue shopping</Link>
          </aside>
        </div>}
    </div>
  </main></StoreFrame>;
}
