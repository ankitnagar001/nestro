import { getProfile } from "@/utils/serverApi";
import { redirect } from "next/navigation";
import React from "react";
import SettingsClient from "./SettingsClient";

export const dynamic = "force-dynamic";

export default async function ProfileSettingsPage() {
  const res = await getProfile();
  if (!res?.success || !res?.data) {
    redirect("/login");
  }

  return <SettingsClient initialUser={res.data} />;
}
