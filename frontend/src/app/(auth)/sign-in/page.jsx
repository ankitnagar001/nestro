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
  User,
} from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";

const perks = [
  "Early access to limited teakwood editions",
  "Save delivery addresses & track shipments live",
  "Complimentary white-glove assembly on eligible orders",
];

export default function Register() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const valuehandler = (e) => {
    const { name, value } = e.target;
    setUserData({
      ...userData,
      [name]: value,
    });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (
      !userData.name.trim() ||
      !userData.email.trim() ||
      userData.password.length < 6
    ) {
      toast.error("Please fill all fields (password min 6 characters)");
      return;
    }

    try {
      setLoading(true);
      const res = await client.post("user/create", userData);
      if (res.data.success) {
        toast.success(res.data.message);
        router.push(
          `/verify-otp?email=${encodeURIComponent(userData.email)}`
        );
        setUserData({ name: "", email: "", password: "" });
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Registration failed");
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
            src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1200&auto=format&fit=crop&q=80"
            alt="Nestro crafted furniture"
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
              Create your Nestro membership and furnish your spaces with warm,
              enduring craftsmanship.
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
              Join Nestro
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#2c2016] mt-1">
              Create Account
            </h2>
            <p className="text-[#6d5c4d] text-xs sm:text-sm mt-1.5">
              Start furnishing with personalized recommendations
            </p>
          </div>

          <form onSubmit={submitHandler} className="mt-7 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#6d5c4d] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="name"
                  required
                  value={userData.name}
                  onChange={valuehandler}
                  placeholder="Aarav Sharma"
                  className="w-full h-11 pl-10 pr-4 bg-[#FAF7F4] border border-[#e6dccf] rounded-xl outline-none text-sm text-[#2c2016] focus:border-[#8b5e3c] focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6d5c4d] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  name="email"
                  required
                  value={userData.email}
                  onChange={valuehandler}
                  placeholder="you@example.com"
                  className="w-full h-11 pl-10 pr-4 bg-[#FAF7F4] border border-[#e6dccf] rounded-xl outline-none text-sm text-[#2c2016] focus:border-[#8b5e3c] focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6d5c4d] mb-1.5">
                Password (min 6 characters)
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="password"
                  required
                  minLength={6}
                  value={userData.password}
                  onChange={valuehandler}
                  placeholder="Create a strong password"
                  type={showPwd ? "text" : "password"}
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
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-xs sm:text-sm text-[#6d5c4d] mt-7">
            Already have an account?
            <Link
              href="/login"
              className="text-[#8b5e3c] ml-1.5 font-semibold hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
