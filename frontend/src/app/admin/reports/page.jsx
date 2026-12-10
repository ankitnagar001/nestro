import {
  FecthAllUser,
  fecthcategory,
  fetchAllOrders,
  fetchProduct,
} from "@/utils/api";
import ReportsClient from "./ReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [prodRes, catRes, orderRes, userRes] = await Promise.all([
    fetchProduct(),
    fecthcategory(),
    fetchAllOrders(),
    FecthAllUser(),
  ]);

  return (
    <ReportsClient
      products={prodRes?.products || []}
      categories={catRes?.data || []}
      orders={orderRes?.data || []}
      users={userRes?.data || []}
    />
  );
}
