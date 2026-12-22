"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { clearCart, saveDemoOrder } from "@/lib/store-browser";
import { money } from "@/lib/store-catalog";
import StoreFrame from "./StoreFrame";
import { EmptyState, useStoreCart } from "./CartStore";
import { ProductImage } from "./ProductCard";

export default function CheckoutStore() {
  const { cart, ready, total } = useStoreCart();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const demo = cart[0]?.product.demo ?? false;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !cart.length) return;
    const form = new FormData(e.currentTarget);
    const details = Object.fromEntries(form.entries());
    setBusy(true); setError("");
    try {
      let orderNumber: string;
      if (demo) {
        orderNumber = `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
        saveDemoOrder({ orderNumber, email: String(details.customerEmail).trim().toLowerCase(), total,
          createdAt: new Date().toISOString(), items: cart, status: "Demo confirmed", demo: true });
      } else {
        const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...details, paymentMethod: "COD", items: cart.map(l => ({ productId: l.product.id, quantity: l.quantity })) }) });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || "Unable to place order.");
        orderNumber = data.order.orderNumber;
      }
      clearCart();
      router.push(`/order-success/${encodeURIComponent(orderNumber)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to place order. Please try again.");
      setBusy(false);
    }
  }
  return <StoreFrame><main className="store-wrap py-8 md:py-12">
    <Link href="/cart" className="mb-5 inline-flex items-center gap-2 text-sm text-[#176b32]"><ArrowLeft size={16}/> Back to bag</Link>
    <p className="eyebrow">Secure checkout</p><h1 className="store-serif mt-1 text-4xl md:text-5xl">Delivery details</h1>
    <div className="mt-7">
      {!ready ? <p>Loading checkout…</p> : !cart.length ? <EmptyState title="Your bag is empty" detail="Add a product before checking out."/> :
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
          <form onSubmit={submit} className="surface grid gap-4 p-5 md:grid-cols-2 md:p-7">
            {demo && <p className="notice md:col-span-2">Demo checkout · No payment will be collected or shipment created. Use sample details.</p>}
            <label className="field-label">Full name<input required name="customerName" autoComplete="name" className="field" maxLength={100}/></label>
            <label className="field-label">Email address<input required type="email" name="customerEmail" autoComplete="email" className="field" maxLength={254}/></label>
            <label className="field-label">Phone number<input required name="customerPhone" type="tel" autoComplete="tel" pattern="[0-9]{10}" inputMode="numeric" className="field"/></label>
            <label className="field-label">PIN code<input required name="pincode" autoComplete="postal-code" pattern="[0-9]{6}" inputMode="numeric" className="field"/></label>
            <label className="field-label md:col-span-2">Street address<textarea required name="shippingAddress" autoComplete="street-address" className="field min-h-24" maxLength={300}/></label>
            <label className="field-label">City<input required name="city" autoComplete="address-level2" className="field" maxLength={100}/></label>
            <label className="field-label">State<input required name="state" autoComplete="address-level1" className="field" maxLength={100}/></label>
            <div className="rounded-xl border border-[#e1d7c5] bg-[#f5eee1] p-4 md:col-span-2">
              <p className="flex items-center gap-2 font-semibold"><LockKeyhole size={17}/> Cash on delivery</p>
              <p className="mt-1 text-xs text-[#536557]">{demo ? "Simulated payment method for preview." : "Pay when your order is delivered."}</p>
            </div>
            {error && <p role="alert" className="notice md:col-span-2">{error}</p>}
            <button type="submit" disabled={busy} className="store-btn gold md:col-span-2">{busy ? "Placing order…" : demo ? "Place demo order" : "Place order"} <ArrowRight size={17}/></button>
          </form>
          <aside className="surface p-5 md:p-6">
            <h2 className="store-serif text-2xl">Order summary</h2>
            <div className="mt-4 divide-y divide-[#e5dfd4]">
              {cart.map(({ product, quantity }) => <div key={product.id} className="flex items-center gap-3 py-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg"><ProductImage src={product.images[0]} alt="" className="h-full w-full object-cover"/></div>
                <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{product.name}</p><p className="text-xs text-[#536557]">Qty {quantity}</p></div>
                <span className="text-sm font-semibold">{money(product.price * quantity)}</span>
              </div>)}
            </div>
            <div className="flex justify-between border-t border-[#e5dfd4] pt-4 text-lg font-bold"><span>Total</span><span>{money(total)}</span></div>
          </aside>
        </div>}
    </div>
  </main></StoreFrame>;
}
