import {
  FecthAllUser,
  fecthcategory,
  fetchAllContacts,
  fetchAllOrders,
  fetchProduct,
  fectroomApi,
} from "@/utils/api";
import { getProfile } from "@/utils/serverApi";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [profileRes, prodRes, catRes, roomRes, userRes, orderRes, contactRes] =
    await Promise.all([
      getProfile(),
      fetchProduct(),
      fecthcategory(),
      fectroomApi(),
      FecthAllUser(),
      fetchAllOrders(),
      fetchAllContacts(),
    ]);

  return (
    <DashboardClient
      user={profileRes?.data || null}
      products={prodRes?.products || []}
      categories={catRes?.data || []}
      rooms={roomRes?.data || []}
      users={userRes?.data || []}
      orders={orderRes?.data || []}
      contacts={contactRes?.data || []}
    />
  );
}
