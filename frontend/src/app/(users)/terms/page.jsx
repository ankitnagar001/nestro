import Link from "next/link";
import React from "react";

export default function TermsPage() {
  return (
    <div className="bg-[#FAF7F4] min-h-screen py-10 px-4 sm:px-6 font-inter">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-[#2c2016] text-white rounded-2xl p-6 sm:p-10">
          <p className="uppercase text-[11px] tracking-[2px] text-[#c6a27e]">
            Legal
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold mt-2">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs text-white/60 mt-2">
            Please read these terms carefully before ordering from Nestro.
          </p>
        </div>

        <div className="bg-white border border-[#e8e0d5] rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-gray-600 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#1e1e1e]">1. Orders &amp; Pricing</h2>
            <p>
              All prices listed on Nestro are in INR (₹) and inclusive of applicable taxes. We reserve the right to cancel or verify orders in case of pricing errors or stock unavailability.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#1e1e1e]">2. Natural Material Variations</h2>
            <p>
              Because our furniture uses natural solid wood and hand-finished textiles, slight variations in wood grain and fabric tone are natural hallmarks of craftsmanship.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#1e1e1e]">3. Warranty &amp; Returns</h2>
            <p>
              Eligible furniture pieces include a 1-year structural warranty and our 30-day return policy. See our{" "}
              <Link href="/returns" className="text-[#8b5e3c] underline">Returns Policy</Link>{" "}
              for details.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#1e1e1e]">4. Contact</h2>
            <p>
              For legal or order queries, reach out via our{" "}
              <Link href="/contact" className="text-[#8b5e3c] underline">Contact page</Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
