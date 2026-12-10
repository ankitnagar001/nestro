"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import client from "@/utils/helper";

function OTPContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const email = searchParams.get("email");

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | error | success
  const [errorMsg, setErrorMsg] = useState("");
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;
    if (status !== "idle") {
      setStatus("idle");
      setErrorMsg("");
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    setStatus("idle");
    setErrorMsg("");
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || "");
    setOtp(next);
    const focusIdx = Math.min(pasted.length, 5);
    document.getElementById(`otp-${focusIdx}`)?.focus();
  };

  const verifyOTP = async (e) => {
    e?.preventDefault();
    if (loading || status === "success") return;
    const code = otp.join("");
    if (code.length !== 6) {
      setStatus("error");
      setErrorMsg("Please enter all 6 digits");
      setShakeKey((k) => k + 1);
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    try {
      setLoading(true);
      const res = await client.post("/user/verify-otp", {
        email,
        otp: code,
      });

      if (res.data.success) {
        setStatus("success");
        setErrorMsg("");
        toast.success(res.data.message);
        setTimeout(() => {
          router.push("/login");
        }, 700);
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Invalid or expired OTP";
      setStatus("error");
      setErrorMsg(msg);
      setShakeKey((k) => k + 1);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const resendOTP = async () => {
    if (cooldown > 0 || resending) return;
    try {
      setResending(true);
      const res = await client.post("/user/resend-otp", { email });
      if (res.data.success) {
        toast.success(res.data.message);
        setCooldown(30);
        setStatus("idle");
        setErrorMsg("");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to resend OTP");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F4] flex items-center justify-center px-4 py-10 font-inter">
      <div className="w-full max-w-5xl bg-white border border-[#e6dccf] rounded-3xl shadow-[0_24px_70px_rgba(44,32,22,0.1)] overflow-hidden grid md:grid-cols-2">
        {/* Left Brand Showcase */}
        <div className="hidden md:flex bg-[#2c2016] text-white p-11 flex-col justify-between">
          <div>
            <Link
              href="/"
              className="uppercase text-3xl font-semibold tracking-[6px] text-white"
            >
              Nestro.
            </Link>
            <p className="mt-5 text-sm text-white/75 leading-relaxed max-w-sm">
              One quick verification step keeps your account, saved addresses,
              and order history protected.
            </p>
          </div>

          <div className="space-y-3 mt-10">
            {[
              "Instant 6-digit email verification",
              "Supports clipboard paste for quick entry",
              "Safe encrypted account protection",
            ].map((perk) => (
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

        {/* Right OTP Form */}
        <div className="p-7 sm:p-11 flex flex-col justify-center">
          <div
            className={`w-11 h-11 rounded-2xl border flex items-center justify-center mb-4 transition-colors ${
              status === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                : status === "error"
                ? "bg-rose-50 border-rose-200 text-rose-600"
                : "bg-[#FAF7F4] border-[#e6dccf] text-[#8b5e3c]"
            }`}
          >
            {status === "success" ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : status === "error" ? (
              <AlertCircle className="h-5 w-5" />
            ) : (
              <MailCheck className="h-5 w-5" />
            )}
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#2c2016]">
            Verify Your Email
          </h2>
          <p className="text-[#6d5c4d] text-xs sm:text-sm mt-1.5">
            Enter the 6-digit verification code sent to
          </p>
          <p className="text-[#8b5e3c] font-semibold text-sm mt-0.5 break-all">
            {email || "your registered email"}
          </p>

          <form onSubmit={verifyOTP}>
            {/* Shake on error, green highlight on success */}
            <motion.div
              key={shakeKey}
              animate={
                status === "error"
                  ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
                  : status === "success"
                  ? { scale: [1, 1.03, 1] }
                  : { x: 0 }
              }
              transition={{ duration: 0.42, ease: "easeInOut" }}
              onPaste={handlePaste}
              className="flex justify-between gap-2 sm:gap-3 mt-7"
            >
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onChange={(e) => handleChange(e.target.value, index)}
                  className={`w-11 h-13 sm:w-13 sm:h-15 rounded-xl border-2 text-center text-lg sm:text-xl font-bold outline-none transition-colors ${
                    status === "error"
                      ? "border-rose-500 bg-rose-50 text-rose-700"
                      : status === "success"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : digit
                      ? "border-[#8b5e3c] bg-white text-[#2c2016]"
                      : "border-[#e6dccf] bg-[#FAF7F4] text-[#2c2016] focus:border-[#8b5e3c]"
                  }`}
                />
              ))}
            </motion.div>

            {/* Status Feedback Message */}
            {status === "error" && errorMsg && (
              <p className="mt-2.5 text-xs font-medium text-rose-600 flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errorMsg}
              </p>
            )}
            {status === "success" && (
              <p className="mt-2.5 text-xs font-semibold text-emerald-600 flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                OTP verified! Redirecting to login...
              </p>
            )}

            <button
              type="submit"
              disabled={loading || status === "success"}
              className={`mt-6 w-full h-11 text-white rounded-xl text-sm font-semibold transition inline-flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer ${
                status === "success"
                  ? "bg-emerald-600"
                  : "bg-[#8b5e3c] hover:bg-[#704625]"
              }`}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : status === "success" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              {status === "success"
                ? "Verified!"
                : loading
                ? "Verifying..."
                : "Verify OTP"}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-[#6d5c4d] mt-6">
            <Link
              href="/login"
              className="inline-flex items-center gap-1 hover:text-[#2c2016]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Login
            </Link>

            <button
              type="button"
              onClick={resendOTP}
              disabled={cooldown > 0 || resending}
              className="inline-flex items-center gap-1 text-[#8b5e3c] font-semibold hover:underline disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
              />
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OTP() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F4] flex items-center justify-center text-sm text-[#6d5c4d]">
          Loading verification...
        </div>
      }
    >
      <OTPContent />
    </Suspense>
  );
}
