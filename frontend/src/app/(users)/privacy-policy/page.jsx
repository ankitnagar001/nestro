import Link from "next/link";
import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#FAF7F4] min-h-screen py-10 px-4 sm:px-6 font-inter">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-[#2c2016] text-white rounded-2xl p-6 sm:p-10">
          <p className="uppercase text-[11px] tracking-[2px] text-[#c6a27e]">
            Legal &amp; Trust
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold mt-2">
            Privacy Policy
          </h1>
          <p className="text-xs text-white/60 mt-2">
            Last updated: {new Date().getFullYear()}
          </p>
        </div>

        <div className="bg-white border border-[#e8e0d5] rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-gray-600 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#1e1e1e]">1. Information We Collect</h2>
            <p>
              When you register, place an order, or submit an enquiry on Nestro, we collect your name, email address, phone number, and delivery address solely to process orders and support your account.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#1e1e1e]">2. How We Use Your Data</h2>
            <p>
              Your data is used to verify your account via OTP, fulfill and deliver furniture orders, provide customer support, and send updates if you subscribe to our newsletter. We never sell your personal information to third parties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#1e1e1e]">3. Cookies &amp; Security</h2>
            <p>
              Nestro uses HTTP-only authentication cookies to keep your session secure and local storage to preserve your shopping cart. All passwords are encrypted before storage.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#1e1e1e]">4. Your Rights &amp; Contact</h2>
            <p>
              You can update your profile and address anytime from{" "}
              <Link href="/profile" className="text-[#8b5e3c] underline">My Profile</Link>{" "}
              or request account/data assistance via our{" "}
              <Link href="/contact" className="text-[#8b5e3c] underline">Contact page</Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
