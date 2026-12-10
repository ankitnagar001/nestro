"use client";

import client from "@/utils/helper";
import React, { useEffect, useState } from "react";
import { KeyRound, Moon, Sun, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { useAdminTheme } from "@/component/admin/AdminThemeProvider";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AdminSettingsPage() {
  const { theme, toggleTheme } = useAdminTheme();
  const [profile, setProfile] = useState({ name: "", email: "", mobile: "" });
  const [pwd, setPwd] = useState({ currentPassword: "", newPassword: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    client
      .get("/user/get-me")
      .then((res) => {
        if (res.data?.success && res.data.user) {
          setProfile({
            name: res.data.user.name || "",
            email: res.data.user.email || "",
            mobile: res.data.user.mobile || "",
          });
        }
      })
      .catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      setSavingProfile(true);
      const res = await client.put("/user/update-profile", {
        name: profile.name,
        mobile: profile.mobile,
      });
      if (res.data.success) toast.success("Admin profile updated");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePwd = async (e) => {
    e.preventDefault();
    try {
      setSavingPwd(true);
      const res = await client.put("/user/change-password", pwd);
      if (res.data.success) {
        toast.success("Password changed");
        setPwd({ currentPassword: "", newPassword: "" });
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to change password");
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Configure administrator profile, security and workspace appearance
        </p>
      </div>

      {/* Workspace Appearance */}
      <Card className="p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg border border-border bg-muted flex items-center justify-center text-amber-500">
            {theme === "dark" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-semibold">Workspace Appearance</h2>
            <p className="text-xs text-muted-foreground">
              Currently using {theme === "dark" ? "Obsidian Dark" : "Clean Light"}{" "}
              mode
            </p>
          </div>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={toggleTheme}>
          Switch to {theme === "dark" ? "Light" : "Dark"}
        </Button>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-amber-500" />
              Profile Details
            </CardTitle>
            <CardDescription>Update your administrator info</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveProfile} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5">
                  Name
                </label>
                <Input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5">
                  Email
                </label>
                <Input
                  type="email"
                  value={profile.email}
                  readOnly
                  className="opacity-70 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5">
                  Mobile
                </label>
                <Input
                  type="text"
                  value={profile.mobile}
                  onChange={(e) =>
                    setProfile({ ...profile, mobile: e.target.value })
                  }
                />
              </div>
              <Button
                type="submit"
                disabled={savingProfile}
                className="bg-amber-600 text-white hover:bg-amber-500"
              >
                {savingProfile ? "Saving..." : "Save Profile"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-amber-500" />
              Change Password
            </CardTitle>
            <CardDescription>Keep your admin account secure</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={updatePwd} className="space-y-4">
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5">
                  Current Password
                </label>
                <Input
                  type="password"
                  required
                  value={pwd.currentPassword}
                  onChange={(e) =>
                    setPwd({ ...pwd, currentPassword: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-xs text-muted-foreground mb-1.5">
                  New Password
                </label>
                <Input
                  type="password"
                  required
                  minLength={6}
                  value={pwd.newPassword}
                  onChange={(e) =>
                    setPwd({ ...pwd, newPassword: e.target.value })
                  }
                />
              </div>
              <Button
                type="submit"
                disabled={savingPwd}
                className="bg-amber-600 text-white hover:bg-amber-500"
              >
                {savingPwd ? "Updating..." : "Update Password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
