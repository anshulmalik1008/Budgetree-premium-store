"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, LogOut, UserRound } from "lucide-react";
import { readDemoOrders, type DemoOrder } from "@/lib/store-browser";
import { money } from "@/lib/store-catalog";
import StoreFrame from "./StoreFrame";

type User = { name: string; email: string };
type Order = { orderNumber: string; total: string | number; status: string; createdAt: string };
async function getAccountData(): Promise<{ user: User | null; orders: Order[]; configured: boolean }> {
  const res = await fetch("/api/auth/me", { cache: "no-store" });
  const data = await res.json();
  let orders: Order[] = [];
  if (data.authenticated) {
    const response = await fetch("/api/orders/my", { cache: "no-store" });
    const body = await response.json();
    orders = body.orders ?? [];
  }
  return { user: data.user ?? null, orders, configured: data.configured !== false };
}
export default function AccountStore({ ordersOnly = false }: { ordersOnly?: boolean }) {
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [demoOrders, setDemoOrders] = useState<DemoOrder[]>([]);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(true);
  async function refresh() {
    try {
      const data = await getAccountData();
      setUser(data.user); setOrders(data.orders); setConfigured(data.configured);
    } catch { setUser(null); setOrders([]); }
    setDemoOrders(readDemoOrders()); setReady(true);
  }
  useEffect(() => {
    let active = true;
    getAccountData().then(data => {
      if (!active) return;
      setUser(data.user); setOrders(data.orders); setConfigured(data.configured);
    }).catch(() => {}).finally(() => {
      if (active) { setDemoOrders(readDemoOrders()); setReady(true); }
    });
    return () => { active = false; };
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const details = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      if (mode === "register") {
        const res = await fetch("/api/auth/customer/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(details) });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || "Registration failed.");
      }
      const res = await fetch("/api/auth/customer/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(details) });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message || "Login failed.");
      await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to sign in."); }
    finally { setBusy(false); }
  }
  async function logout() {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) throw new Error();
      await refresh();
    } catch { setError("Unable to sign out. Please try again."); }
    finally { setBusy(false); }
  }
  const allOrders = [...orders, ...demoOrders];
  return <StoreFrame><main className="store-wrap py-8 md:py-12">
    <p className="eyebrow">Customer space</p>
    <h1 className="store-serif mt-1 text-4xl md:text-5xl">{ordersOnly ? "My orders" : "My account"}</h1>
    {!ready ? <p className="mt-6">Loading account…</p> : <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,400px)_1fr]">
      {!ordersOnly && <section className="surface p-6">
        {!configured ? <p className="notice">Customer accounts require a configured database. Demo orders remain available on this device.</p> : user ? <>
          <UserRound size={28} className="text-[#98743b]"/><h2 className="store-serif mt-3 text-3xl">{user.name}</h2>
          <p className="mt-1 text-sm text-[#6e6961]">{user.email}</p>
          <button type="button" disabled={busy} onClick={logout} className="store-btn outline mt-5"><LogOut size={16}/> Sign out</button>
        </> : <>
          <div className="mb-5 flex gap-2 rounded-xl bg-[#eee7da] p-1">
            {(["login", "register"] as const).map(m => <button key={m} type="button" onClick={() => { setMode(m); setError(""); }} className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${mode === m ? "bg-[#191713] text-white" : ""}`}>{m === "login" ? "Sign in" : "Create account"}</button>)}
          </div>
          <form onSubmit={submit} className="grid gap-4">
            {mode === "register" && <label className="field-label">Name<input required name="name" autoComplete="name" className="field"/></label>}
            <label className="field-label">Email<input required type="email" name="email" autoComplete="email" className="field"/></label>
            <label className="field-label">Password<input required type="password" name="password" minLength={6} autoComplete={mode === "login" ? "current-password" : "new-password"} className="field"/></label>
            <button disabled={busy} className="store-btn gold" type="submit">{busy ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={16}/></button>
          </form>
        </>}
        {error && <p className="notice mt-4" role="alert">{error}</p>}
      </section>}
      <section className="surface p-6">
        <h2 className="store-serif text-2xl">Order history</h2>
        {!allOrders.length ? <p className="mt-4 text-sm text-[#6e6961]">{user ? "Your orders will appear here." : "Sign in to view your orders, or track an order using its number and email."}</p> :
          <div className="mt-3 divide-y divide-[#e5dfd4]">{allOrders.map(o => <div key={o.orderNumber} className="flex flex-wrap justify-between gap-2 py-4">
            <div><p className="break-all text-sm font-semibold">{o.orderNumber}</p><p className="mt-1 text-xs text-[#6e6961]">{new Date(o.createdAt).toLocaleDateString("en-IN")} · {o.status}</p></div>
            <span className="font-bold">{money(Number(o.total))}</span>
          </div>)}</div>}
        <div className="mt-4 flex flex-wrap gap-3"><Link href="/track-order" className="store-btn outline">Track an order</Link>
          {ordersOnly && <Link href="/account" className="store-btn">Account</Link>}</div>
      </section>
    </div>}
  </main></StoreFrame>;
}
