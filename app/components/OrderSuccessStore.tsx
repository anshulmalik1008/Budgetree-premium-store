"use client";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import StoreFrame from "./StoreFrame";

export default function OrderSuccessStore({ id }: { id: string }) {
  const demo = id.startsWith("DEMO-");
  return <StoreFrame><main className="store-wrap py-12">
    <div className="surface mx-auto max-w-xl p-7 text-center md:p-12">
      <CheckCircle2 size={52} className="mx-auto text-[#98743b]"/>
      <p className="eyebrow mt-5">{demo ? "Demo order" : "Order confirmation"}</p>
      <h1 className="store-serif mt-2 text-4xl">{demo ? "Demo order created." : "Thank you for your order."}</h1>
      <p className="mt-4 text-sm text-[#6e6961]">{demo ? "This preview order is stored only on this device. No payment or shipment was created." : "Keep your order number to track your delivery."}</p>
      <div className="my-6 rounded-xl bg-[#f0e8da] p-4"><p className="eyebrow">Order number</p><p className="mt-1 font-bold">{id}</p></div>
      <div className="flex flex-wrap justify-center gap-3"><Link href="/track-order" className="store-btn gold">Track order <ArrowRight size={16}/></Link><Link href="/shop" className="store-btn outline">Continue shopping</Link></div>
    </div>
  </main></StoreFrame>;
}
