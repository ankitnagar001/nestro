"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import client from "@/utils/helper";
import ProfileSidebar from "@/component/website/profile/ProfileSidebar";
import ProfileSubHeader from "@/component/website/profile/ProfileSubHeader";

export default function ProfileSecurityPage() {
  const cartItems = useSelector((store) => store.cart?.items) || [];
  const [saving, setSaving] = useState(false);
  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    try {
      setSaving(true);
      const res = await client.put("/user/change-password", {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      if (res.data.success) {
        toast.success("Password updated successfully");
        setPwdForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to change password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F4] py-6 sm:py-10 px-3 sm:px-6 font-inter">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ProfileSidebar bagCount={cartItems.length} />

          <main className="lg:col-span-9 space-y-4">
            <ProfileSubHeader
              title="Security & Password"
              subtitle="Update your Nestro login password"
              backHref="/profile"
              backLabel="Back to Account"
            />

            <form
              onSubmit={handleChangePassword}
              className="bg-white border border-[#e8e0d5] rounded-2xl p-5 sm:p-7 space-y-4 max-w-2xl"
            >
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1.5">
                  Current Password *
                </label>
                <input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, currentPassword: e.target.value })
                  }
                  className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1.5">
                  New Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwdForm.newPassword}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, newPassword: e.target.value })
                  }
                  className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1.5">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwdForm.confirmPassword}
                  onChange={(e) =>
                    setPwdForm({ ...pwdForm, confirmPassword: e.target.value })
                  }
                  className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-[#8b5e3c] hover:bg-[#734b2e] text-white px-6 py-2.5 rounded-xl text-sm font-medium cursor-pointer disabled:opacity-60"
                  >
                    {saving ? "Updating..." : "Update Password"}
                  </button>
                  <Link
                    href="/profile"
                    className="border border-[#e8e0d5] px-4 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-[#FAF7F4]"
                  >
                    Cancel
                  </Link>
                </div>
                <Link
                  href="/forget-password"
                  className="text-xs text-[#8b5e3c] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </form>
          </main>
        </div>
      </div>
    </div>
  );
}
