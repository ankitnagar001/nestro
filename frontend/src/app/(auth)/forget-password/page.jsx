"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpStatus, setOtpStatus] = useState("idle"); // idle | error | success
  const [shakeKey, setShakeKey] = useState(0);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim() || loading) return;

    try {
      setLoading(true);
      const res = await client.post("/user/forgot-password", {
        email: email.trim(),
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setCooldown(30);
        setStep(2);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (otp.trim().length !== 6) {
      setOtpStatus("error");
      setShakeKey((k) => k + 1);
      toast.error("Please enter the 6-digit OTP");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const res = await client.post("/user/reset-password", {
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });
      if (res.data.success) {
        setOtpStatus("success");
        toast.success(res.data.message);
        setTimeout(() => router.push("/login"), 600);
      }
    } catch (error) {
      setOtpStatus("error");
      setShakeKey((k) => k + 1);
      toast.error(error?.response?.data?.message || "Invalid OTP or expired");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || loading) return;
    try {
      setLoading(true);
      const res = await client.post("/user/forgot-password", {
        email: email.trim(),
      });
      if (res.data.success) {
        toast.success("New OTP sent to your email");
        setCooldown(30);
        setOtpStatus("idle");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F4] text-[#2c2016] px-4 py-10 font-inter">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-6">
          <Link
            href="/"
            className="uppercase text-3xl font-semibold tracking-[6px] text-[#8b5e3c]"
          >
            Nestro.
          </Link>
        </div>

        <div className="rounded-3xl bg-white border border-[#e6dccf] shadow-[0_24px_70px_rgba(44,32,22,0.1)] p-7 sm:p-9">
          <div className="flex items-center justify-between gap-2 mb-5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8b5e3c]">
              Step {step} of 2
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-[#efe7dd] overflow-hidden max-w-[140px]">
              <div
                className="h-full rounded-full bg-[#8b5e3c] transition-all"
                style={{ width: step === 1 ? "50%" : "100%" }}
              />
            </div>
          </div>

          {step === 1 ? (
            <div>
              <h1 className="text-2xl font-bold text-[#2c2016]">
                Reset your password
              </h1>
              <p className="text-xs sm:text-sm text-[#6d5c4d] mt-2 leading-relaxed">
                Enter your registered email address and we&apos;ll send a 6-digit
                verification code.
              </p>

              <form className="mt-6 space-y-4" onSubmit={handleSendOtp}>
                <div className="relative">
                  <Mail className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#e6dccf] bg-[#FAF7F4] text-sm text-[#2c2016] outline-none focus:border-[#8b5e3c] focus:bg-white transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-[#8b5e3c] hover:bg-[#704625] text-sm font-semibold text-white transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                  {loading ? "Sending OTP..." : "Send Reset OTP"}
                </button>
              </form>
            </div>
          ) : (
            <div>
              <h1 className="text-2xl font-bold text-[#2c2016]">
                Enter OTP &amp; Password
              </h1>
              <p className="text-xs sm:text-sm text-[#6d5c4d] mt-1.5">
                Code sent to{" "}
                <span className="font-semibold text-[#8b5e3c]">{email}</span>
              </p>

              <form className="mt-5 space-y-3.5" onSubmit={handleResetPassword}>
                <motion.div
                  key={shakeKey}
                  animate={
                    otpStatus === "error"
                      ? { x: [0, -9, 9, -6, 6, -3, 3, 0] }
                      : { x: 0 }
                  }
                  transition={{ duration: 0.4 }}
                  className="relative"
                >
                  <KeyRound className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      setOtpStatus("idle");
                      setOtp(e.target.value.replace(/\D/g, ""));
                    }}
                    placeholder="6-digit OTP"
                    className={`w-full h-11 pl-10 pr-4 rounded-xl border text-sm font-mono tracking-widest outline-none transition ${
                      otpStatus === "error"
                        ? "border-rose-500 bg-rose-50 text-rose-700"
                        : otpStatus === "success"
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-[#e6dccf] bg-[#FAF7F4] text-[#2c2016] focus:border-[#8b5e3c] focus:bg-white"
                    }`}
                  />
                </motion.div>

                <div className="relative">
                  <Lock className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPwd ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New Password (min 6 chars)"
                    className="w-full h-11 pl-10 pr-10 rounded-xl border border-[#e6dccf] bg-[#FAF7F4] text-sm text-[#2c2016] outline-none focus:border-[#8b5e3c] focus:bg-white transition"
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

                <div className="relative">
                  <Lock className="h-4 w-4 text-[#8c7c6d] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPwd ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm New Password"
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#e6dccf] bg-[#FAF7F4] text-sm text-[#2c2016] outline-none focus:border-[#8b5e3c] focus:bg-white transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-[#8b5e3c] hover:bg-[#704625] text-sm font-semibold text-white transition inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loading ? "Resetting..." : "Reset Password"}
                </button>
              </form>

              <div className="flex justify-between items-center mt-5 text-xs text-[#6d5c4d]">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtpStatus("idle");
                  }}
                  className="hover:text-[#8b5e3c] cursor-pointer"
                >
                  Change email
                </button>
                <button
                  type="button"
                  disabled={loading || cooldown > 0}
                  onClick={handleResend}
                  className="inline-flex items-center gap-1 font-semibold text-[#8b5e3c] hover:underline disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
                </button>
              </div>
            </div>
          )}
        </div>

        <Link
          href="/login"
          className="mt-7 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-[#6d5c4d] hover:text-[#8b5e3c] transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
