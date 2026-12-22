import Link from "next/link";
import { notFound } from "next/navigation";
import StoreFrame from "@/app/components/StoreFrame";

const pages: Record<string, { title: string; paragraphs: string[] }> = {
  help: { title: "Help centre", paragraphs: [
    "Browse the shop by category or use the search bar to find products by name or brand.",
    "To check an order, open Track order and enter the order number and the email used at checkout.",
    "Sample products and demo orders are labelled in preview mode. Demo orders stay on the device used to place them.",
  ] },
  about: { title: "About the store", paragraphs: [
    "Budgetree Premium Store brings together a curated selection of electronics, fashion, home and gifting essentials.",
    "Explore collections, save products to your wishlist and manage your shopping bag from any store page.",
  ] },
};
export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const page = pages[(await params).slug];
  if (!page) notFound();
  return <StoreFrame><main className="store-wrap py-10">
    <div className="surface mx-auto max-w-3xl p-7 md:p-10">
      <p className="eyebrow">Budgetree Premium Store</p>
      <h1 className="store-serif mt-2 text-4xl">{page.title}</h1>
      {page.paragraphs.map(p => <p key={p} className="mt-4 leading-7 text-[#625a4f]">{p}</p>)}
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/track-order" className="store-btn">Track order</Link><Link href="/shop" className="store-btn outline">Shop all</Link></div>
    </div>
  </main></StoreFrame>;
}
