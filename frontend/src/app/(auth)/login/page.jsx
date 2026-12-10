"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";

const perks = [
  "Curated solid wood & Scandinavian designs",
  "Live delivery tracking & white-glove setup",
  "Exclusive seasonal offers & member pricing",
];

export default function Login() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [userdata, setUserData] = useState({
    email: "",
    password: "",
  });

  const valuehandler = (e) => {
    const { name, value } = e.target;
    setUserData({
      ...userdata,
      [name]: value,
    });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);

    try {
      const lsCart =
        typeof window !== "undefined" ? localStorage.getItem("cart") : null;
      const res = await client.post("/user/login", userdata);
      if (res.data.success) {
        toast.success(res.data.message);
        setUserData({ email: "", password: "" });

        const user = res.data.user;
        localStorage.setItem("user", user._id);

        let cart_item = [];
        if (lsCart) {
          try {
            cart_item = JSON.parse(lsCart)?.items || [];
          } catch {
            cart_item = [];
          }
        }
        try {
          const cart_response = await client.post("/cart/create", {
            cartItem: cart_item,
            userId: user._id,
          });
          if (cart_response.data.success) {
            localStorage.removeItem("cart");
            const latest_cart = cart_response.data.latest_cart || [];
            let OrignalTotal = 0;
            let finalTotal = 0;
            const new_cart = latest_cart
              .filter((i) => i.pid)
              .map((item) => {
                OrignalTotal += item.pid.originalPrice * item.qty;
                finalTotal += item.pid.salePrice * item.qty;
                return {
                  id: item.pid._id,
                  name: item.pid.name,
                  salePrice: item.pid.salePrice,
                  originalPrice: item.pid.originalPrice,
                  thumbnail: item.pid.thumbnail,
                  qty: item.qty,
                };
              });

            localStorage.setItem(
              "cart",
              JSON.stringify({
                items: new_cart,
                OrignalTotal,
                finalTotal,
              })
            );
          }
        } catch {
          // ignore optional cart sync failures
        }

        if (["admin", "superadmin"].includes(user.role?.toLowerCase())) {
          router.push("/admin");
        } else {
          router.push("/");
        }
        router.refresh();
      }
    } catch (error) {
      if (error.response?.data?.isVerified === false) {
        toast.error(error.response.data.message);
        router.push(
          `/verify-otp?email=${encodeURIComponent(error.response.data.email)}`
        );
        return;
      }

      toast.error(error.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F4] flex items-center justify-center px-4 py-10 font-inter">
      <div className="w-full max-w-5xl bg-white border border-[#e6dccf] rounded-3xl shadow-[0_24px_70px_rgba(44,32,22,0.1)] overflow-hidden grid md:grid-cols-2">
        {/* Left Brand Showcase */}
        <div className="hidden md:flex bg-[#2c2016] text-white p-11 flex-col justify-between relative overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&auto=format&fit=crop&q=80"
            alt="Nestro interior"
            className="absolute inset-0 w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2c2016] via-[#2c2016]/85 to-[#2c2016]/70" />

          <div className="relative z-10">
            <Link
              href="/"
              className="uppercase text-3xl font-semibold tracking-[6px] text-white"
            >
              Nestro.
            </Link>
            <p className="mt-5 text-sm text-white/75 leading-relaxed max-w-sm">
              Welcome back. Sign in to manage your saved spaces, track orders,
              and discover seasonal collections.
            </p>
          </div>

          <div className="relative z-10 space-y-3 mt-10">
            {perks.map((perk) => (
              <div
                key={perk}
                className="flex items-center gap-2.5 text-xs text-[#e8dfd4]"
              >
                <CheckCircle2 className="h-4 w-4 text-[#d6bfa7] shrink-0" />
                <span>{perk}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form */}
        <div className="p-7 sm:p-11 flex flex-col justify-center">
          <Link
            href="/"
            className="md:hidden uppercase text-xl font-bold tracking-[4px] text-[#8b5e3c] mb-5 inline-block"
          >
            Nestro.
          </Link>

          <div>
            <p className="text-[11px] uppercase tracking-[2px] text-[#8b5e3c] font-semibold">
              Member Sign In
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2c2016] mt-1">
              Welcome Back
            </h2>
            <p className="text-[#6d5c4d] text-xs sm:text-sm mt-1.5">
              Sign in to access your Nestro account
            </p>
          </div>

          <form onSubmit={submitHandler} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#6d5c4d] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  name="email"
                  value={userdata.email}
                  onChange={valuehandler}
                  className="w-full h-11 pl-10 pr-4 bg-[#FAF7F4] border border-[#e6dccf] rounded-xl outline-none text-sm text-[#2c2016] focus:border-[#8b5e3c] focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6d5c4d] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPwd ? "text" : "password"}
                  required
                  placeholder="Enter your password"
                  name="password"
                  value={userdata.password}
                  onChange={valuehandler}
                  className="w-full h-11 pl-10 pr-10 bg-[#FAF7F4] border border-[#e6dccf] rounded-xl outline-none text-sm text-[#2c2016] focus:border-[#8b5e3c] focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="text-[#8c7c6d] hover:text-[#2c2016] absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  {showPwd ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs pt-1">
              <label className="flex gap-2 items-center text-[#6d5c4d] cursor-pointer">
                <input type="checkbox" className="accent-[#8b5e3c]" />
                Remember me
              </label>

              <Link
                href="/forget-password"
                className="text-[#8b5e3c] font-medium hover:underline"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#8b5e3c] hover:bg-[#704625] text-white rounded-xl text-sm font-semibold transition inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer mt-2"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-xs sm:text-sm text-[#6d5c4d] mt-7">
            Don&apos;t have an account?
            <Link
              href="/sign-in"
              className="text-[#8b5e3c] ml-1.5 font-semibold hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
