import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetail from "@/app/components/ProductDetail";
import { getStoreProduct } from "@/lib/store-data";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const product = await getStoreProduct((await params).id);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    ...(product.demo ? { robots: { index: false, follow: true } } : {}),
    description: product.description.slice(0, 160),
    openGraph: { title: product.name, description: product.description.slice(0, 160), ...(product.images[0] ? { images: [product.images[0]] } : {}) },
  };
}
export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const product = await getStoreProduct((await params).id);
  if (!product) notFound();
  return <ProductDetail product={product}/>;
}
