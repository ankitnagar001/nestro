import { fectroomApi } from "@/utils/api";
import RoomTypesClient from "./RoomTypesClient";

export const dynamic = "force-dynamic";

export default async function RoomTypePage() {
  const itemroom = await fectroomApi();
  return <RoomTypesClient rooms={itemroom?.data || []} />;
}
