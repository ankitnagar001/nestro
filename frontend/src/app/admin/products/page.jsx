import { fecthcategory, fectroomApi, fetchProduct } from "@/utils/api";
import ProductsClient from "./ProductsClient";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [prodRes, catRes, roomRes] = await Promise.all([
    fetchProduct(),
    fecthcategory(),
    fectroomApi(),
  ]);

  return (
    <ProductsClient
      products={prodRes?.products || []}
      categories={catRes?.data || []}
      rooms={roomRes?.data || []}
    />
  );
}
