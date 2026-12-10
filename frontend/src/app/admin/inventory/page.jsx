import { fecthcategory, fectroomApi, fetchProduct } from "@/utils/api";
import InventoryClient from "./InventoryClient";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const [prodRes, catRes, roomRes] = await Promise.all([
    fetchProduct(),
    fecthcategory(),
    fectroomApi(),
  ]);

  return (
    <InventoryClient
      products={prodRes?.products || []}
      categories={catRes?.data || []}
      rooms={roomRes?.data || []}
    />
  );
}
