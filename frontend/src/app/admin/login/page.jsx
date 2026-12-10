"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";

export default function AdminLogin() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const formData = new FormData(e.target);
    const email = formData.get("email");
    const password = formData.get("password");

    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }

    try {
      setLoading(true);
      const res = await client.post("/user/login", { email, password });
      if (res.data.success) {
        const user = res.data.user;
        if (!["admin", "superadmin"].includes(user.role?.toLowerCase())) {
          await client.post("/user/logout").catch(() => {});
          toast.error("Access denied. Admin account required.");
          return;
        }
        localStorage.setItem("user", user._id);
        toast.success("Welcome back, Admin!");
        router.push("/admin");
        router.refresh();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Invalid admin credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F4] flex items-center justify-center p-4 sm:p-6 font-inter">
      <div className="w-full max-w-4xl rounded-3xl overflow-hidden bg-white border border-[#e8e0d5] shadow-lg grid grid-cols-1 lg:grid-cols-12">
        {/* Left Espresso Brand Panel */}
        <div className="lg:col-span-5 bg-[#2c2016] text-white p-7 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#8b5e3c] text-white font-bold flex items-center justify-center text-sm">
                N
              </div>
              <span className="uppercase tracking-[3px] text-sm font-semibold">
                Nestro.
              </span>
            </div>

            <div className="pt-2 space-y-2">
              <p className="uppercase text-[10px] tracking-[2.5px] text-[#c6a27e]">
                Admin Suite
              </p>
              <h2 className="text-2xl font-semibold leading-snug">
                Store Command Center
              </h2>
              <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
                Manage furniture catalog, customer orders, return requests, and
                Razorpay payment settlements from one place.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-white/5 p-3.5 flex items-start gap-2.5 text-xs text-white/80">
            <ShieldCheck className="h-4 w-4 text-[#c6a27e] shrink-0 mt-0.5" />
            <span>
              Restricted access. Only authorized Nestro administrator accounts
              can sign in here.
            </span>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-[#1e1e1e]">Admin Sign In</h1>
            <p className="text-xs sm:text-sm text-[#6d5c4d] mt-1">
              Enter your administrator credentials to access the dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-[#5c5147] mb-1.5">
                Admin Email *
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#8b5e3c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="admin@nestro.in"
                  disabled={loading}
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#e6dccf] bg-[#FAF7F4] text-sm text-[#1e1e1e] placeholder:text-[#9a8b7c] outline-none focus:border-[#8b5e3c] focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5c5147] mb-1.5">
                Password *
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#8b5e3c] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Enter your password"
                  disabled={loading}
                  className="w-full h-11 pl-10 pr-11 rounded-xl border border-[#e6dccf] bg-[#FAF7F4] text-sm text-[#1e1e1e] placeholder:text-[#9a8b7c] outline-none focus:border-[#8b5e3c] focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b5e3c] hover:text-[#6f452c] p-1 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#2c2016] hover:bg-[#3f2e20] text-white rounded-xl text-sm font-semibold transition cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Signing in..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-[#efe7dd] flex items-center justify-between text-xs">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[#8b5e3c] hover:underline font-medium"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Nestro Store
            </Link>
            <Link
              href="/forget-password"
              className="text-[#6d5c4d] hover:text-[#8b5e3c]"
            >
              Forgot password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
