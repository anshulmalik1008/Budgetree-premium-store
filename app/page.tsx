import HomeStore from "./components/HomeStore";
import { getCatalog } from "@/lib/store-data";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const catalog = await getCatalog({ limit: 12 });
  return <HomeStore catalog={catalog}/>;
}
