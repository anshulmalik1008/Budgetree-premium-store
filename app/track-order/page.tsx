"use client";

import { useState, type FormEvent } from "react";
import { PackageSearch, Search } from "lucide-react";
import { readDemoOrders } from "@/lib/store-browser";
import { money } from "@/lib/store-catalog";
import StoreFrame from "@/app/components/StoreFrame";

type Tracking = { orderNumber: string; status: string; total: string | number; createdAt: string; demo?: boolean };
export default function TrackOrderPage() {
  const [order, setOrder] = useState<Tracking | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError(""); setOrder(null); setBusy(true);
    const data = new FormData(e.currentTarget);
    const orderNumber = String(data.get("orderNumber")).trim().toUpperCase();
    const email = String(data.get("email")).trim().toLowerCase();
    try {
      if (orderNumber.startsWith("DEMO-")) {
        const found = readDemoOrders().find(o => o.orderNumber === orderNumber && o.email === email);
        if (!found) throw new Error("Demo order not found on this device. Check the order number and email.");
        setOrder(found);
      } else {
        const res = await fetch("/api/orders/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber, email }) });
        const body = await res.json();
        if (!res.ok || !body.success) throw new Error(body.message || "Order not found.");
        setOrder(body.order);
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to track order."); }
    finally { setBusy(false); }
  }
  return <StoreFrame><main className="store-wrap py-8 md:py-12">
    <p className="eyebrow">Customer care</p><h1 className="store-serif mt-1 text-4xl md:text-5xl">Track your order</h1>
    <div className="mt-7 grid items-start gap-5 lg:grid-cols-2">
      <form onSubmit={submit} className="surface grid gap-4 p-6">
        <p className="text-sm text-[#6e6961]">Enter the order number and email used at checkout.</p>
        <label className="field-label">Order number<input required name="orderNumber" placeholder="BGT-…" className="field"/></label>
        <label className="field-label">Email address<input required type="email" name="email" autoComplete="email" className="field"/></label>
        <button disabled={busy} className="store-btn gold"><Search size={17}/> {busy ? "Searching…" : "Track order"}</button>
        {error && <p className="notice" role="alert">{error}</p>}
      </form>
      {order && <section className="surface p-6" aria-live="polite">
        <PackageSearch size={30} className="text-[#98743b]"/>
        <p className="eyebrow mt-4">{order.demo ? "Demo order" : "Order status"}</p>
        <h2 className="store-serif mt-1 text-3xl">{order.status}</h2>
        <p className="mt-3 break-all text-sm">{order.orderNumber}</p>
        <p className="mt-1 text-sm text-[#6e6961]">{new Date(order.createdAt).toLocaleDateString("en-IN")} · {money(Number(order.total))}</p>
      </section>}
    </div>
  </main></StoreFrame>;
}
