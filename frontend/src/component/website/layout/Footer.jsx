"use client";
import React, { useState } from 'react'
import Link from 'next/link';
import { toast } from 'sonner';

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed to Nestro updates!");
    setEmail("");
  };

  return (
    <footer className="w-full font-inter bg-[#1a1208] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        <div className="text-[#d6bfa7] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 py-10 border-b border-[rgba(255,255,255,0.18)]">

          {/* Column 1 */}
          <div>
            <Link href="/" className="uppercase tracking-[2px] font-medium mb-3 inline-block">
              Nestro.
            </Link>

            <p className="text-xs text-[rgba(255,255,255,0.45)] mb-5 leading-relaxed">
              Curated furniture for thoughtful homes.
              Crafted with intention, made to endure.
            </p>

            {/* Newsletter */}
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full h-10 px-3 text-xs text-white bg-[rgba(255,255,255,0.07)] outline-none rounded-t-sm sm:rounded-l-sm sm:rounded-tr-none"
              />

              <button type="submit" className="h-10 px-4 bg-[#8b5e3c] text-white rounded-b-sm sm:rounded-r-sm sm:rounded-bl-none text-xs cursor-pointer hover:opacity-90">
                Subscribe
              </button>
            </form>
          </div>

          {/* Column 2 */}
          <div className="text-xs">
            <p className="uppercase tracking-[1px] font-medium mb-3">
              Company
            </p>

            <ul className="text-[rgba(255,255,255,0.45)] space-y-2">
              <li><Link href="/about" className="hover:text-[#d6bfa7] transition">Our Story</Link></li>
              <li><Link href="/sustainability" className="hover:text-[#d6bfa7] transition">Sustainability</Link></li>
              <li><Link href="/showrooms" className="hover:text-[#d6bfa7] transition">Showrooms</Link></li>
              <li><Link href="/store" className="hover:text-[#d6bfa7] transition">Shop Collection</Link></li>
            </ul>
          </div>

          {/* Column 3 */}
          <div className="text-xs">
            <p className="uppercase tracking-[1px] font-medium mb-3">
              Support
            </p>

            <ul className="text-[rgba(255,255,255,0.45)] space-y-2">
              <li><Link href="/shipping" className="hover:text-[#d6bfa7] transition">Shipping &amp; Delivery</Link></li>
              <li><Link href="/returns" className="hover:text-[#d6bfa7] transition">Returns</Link></li>
              <li><Link href="/faq" className="hover:text-[#d6bfa7] transition">FAQs</Link></li>
              <li><Link href="/contact" className="hover:text-[#d6bfa7] transition">Contact</Link></li>
            </ul>
          </div>

          {/* Column 4 */}
          <div className="text-xs">
            <p className="uppercase tracking-[1px] font-medium mb-3">
              Legal &amp; Account
            </p>

            <ul className="text-[rgba(255,255,255,0.45)] space-y-2">
              <li><Link href="/privacy-policy" className="hover:text-[#d6bfa7] transition">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#d6bfa7] transition">Terms &amp; Conditions</Link></li>
              <li><Link href="/profile" className="hover:text-[#d6bfa7] transition">My Profile</Link></li>
              <li><Link href="/cart" className="hover:text-[#d6bfa7] transition">Shopping Cart</Link></li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[rgba(255,255,255,0.35)]">
          <span>© {new Date().getFullYear()} Nestro. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-[#d6bfa7] transition">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#d6bfa7] transition">Terms</Link>
            <Link href="/returns" className="hover:text-[#d6bfa7] transition">Returns</Link>
          </div>
        </div>

      </div>
    </footer>
  )
}
