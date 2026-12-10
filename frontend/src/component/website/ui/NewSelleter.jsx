"use client";
import React, { useState } from "react";
import { toast } from "sonner";

export default function NewSelleter() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Thank you for joining the Nestro design community!");
    setEmail("");
  };

  return (
    <section className="bg-[#1a1208] rounded-2xl px-6 md:px-12 py-10">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-2xl md:text-3xl font-normal text-white leading-tight">
            Join Our <span className="italic text-[#d6bfa7]">Design Community</span>
          </h2>
          <p className="text-sm text-white/60">
            Subscribe to get exclusive offers, design inspiration, and early access to new collections.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
          <input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1 md:w-[280px] bg-white/10 border border-[#c6a27e]/30 text-[#d6bfa7] placeholder-white/40 rounded-md px-4 py-2.5 text-sm outline-none focus:border-[#c6a27e]/60 transition-colors"
          />
          <button
            type="submit"
            className="bg-[#8b5e3c] text-white text-[11px] tracking-[0.08em] uppercase rounded-md px-6 py-2.5 font-medium hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}
