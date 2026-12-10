import { getProfile } from "@/utils/serverApi";
import { redirect } from "next/navigation";
import React from "react";

export const dynamic = "force-dynamic";

export default async function ProfileLayout({ children }) {
  const res = await getProfile();
  if (!res?.success || !res?.data) {
    redirect("/login");
  }

  return <>{children}</>;
}
