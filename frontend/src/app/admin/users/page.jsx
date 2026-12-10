import { FecthAllUser } from "@/utils/api";
import UsersTableClient from "./UsersTableClient";

export const dynamic = "force-dynamic";

export default async function UserTable() {
  const res = await FecthAllUser();
  return <UsersTableClient users={res?.data || []} />;
}
