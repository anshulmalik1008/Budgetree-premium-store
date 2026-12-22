import OrderSuccessStore from "@/app/components/OrderSuccessStore";
export default async function OrderSuccess({ params }: { params: Promise<{ id: string }> }) {
  return <OrderSuccessStore id={(await params).id}/>;
}
