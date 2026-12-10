import Link from "next/link";
import React from "react";

const craftPillars = [
  {
    num: "01",
    title: "Seasoned Solid Timber",
    text: "Every frame is built from kiln-dried teak and ash wood selected for stability in Indian climates.",
  },
  {
    num: "02",
    title: "Workshop-Direct Pricing",
    text: "Designed in Jaipur and delivered straight from our workshop floor without retail markups.",
  },
  {
    num: "03",
    title: "Thoughtful Proportions",
    text: "Clean silhouettes scaled comfortably for modern apartments, studios, and family living rooms.",
  },
  {
    num: "04",
    title: "Scheduled Delivery",
    text: "Careful transit packaging and room-of-choice placement across major Indian cities.",
  },
];

export default function About() {
  return (
    <div className="bg-[#FAF7F4] text-[#1e1e1e] font-inter">
      {/* Top Studio Hero */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-10">
        <div className="rounded-2xl bg-[#2c2016] text-white p-5 sm:p-10 md:px-14 md:py-12 flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-6 lg:gap-12">
          <div className="flex-1 space-y-3 sm:space-y-3.5 max-w-lg">
            <p className="uppercase tracking-[2.5px] text-[10px] sm:text-[11px] text-[#c6a27e]">
              About Nestro — Since 2016
            </p>
            <h1 className="text-2xl sm:text-4xl font-light text-white leading-tight tracking-tight">
              Crafted For{" "}
              <span className="italic font-normal text-[#d6bfa7]">
                Everyday Homes
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              Founded in Jaipur, Nestro brings together seasoned solid wood,
              honest joinery, and thoughtful design made to stay with your
              family for years.
            </p>
            <div className="pt-1.5 sm:pt-2">
              <Link
                href="/showrooms"
                className="w-full sm:w-auto justify-center inline-flex items-center gap-2 bg-[#8b5e3c] hover:bg-[#9c6b46] text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium transition"
              >
                <span>Visit Our Showrooms</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-[44%] h-48 sm:h-64 rounded-xl overflow-hidden shrink-0 bg-[#3a2a1d]">
            <img
              src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1000&auto=format&fit=crop&q=85"
              data-fallback="/banner-fallback.svg"
              alt="Modern living space curated by Nestro"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-16 grid lg:grid-cols-2 gap-7 md:gap-10 items-center">
        <div className="overflow-hidden rounded-2xl border border-[#e8e0d5] bg-white">
          <img
            src="https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=900&auto=format&fit=crop&q=85"
            data-fallback="/banner-fallback.svg"
            alt="Nestro living room interior"
            className="w-full h-[240px] sm:h-[360px] object-cover"
          />
        </div>

        <div className="space-y-3.5 sm:space-y-4">
          <p className="uppercase tracking-[2px] text-[11px] font-medium text-[#8b5e3c]">
            Our Story
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold text-[#1e1e1e] leading-snug">
            Built to stay in your home, not just fill a corner.
          </h2>
          <p className="text-sm md:text-base text-[#5c5147] leading-relaxed">
            Nestro began with a simple observation: most furniture is either
            mass-produced for a season or priced out of reach. Working alongside
            woodworkers in Rajasthan, we set out to make solid-wood sofas,
            dining tables, and storage pieces that feel calm and dependable.
          </p>
          <p className="text-sm md:text-base text-[#5c5147] leading-relaxed">
            Every silhouette goes through months of prototyping for seat depth,
            joinery strength, and fabric wear before reaching our catalogue.
          </p>
          <div className="pt-2 flex items-center gap-5 text-sm">
            <Link
              href="/showrooms"
              className="text-[#8b5e3c] font-medium hover:underline"
            >
              Visit our showrooms
            </Link>
            <Link
              href="/contact"
              className="text-[#1e1e1e] font-medium hover:text-[#8b5e3c] transition"
            >
              Contact our team
            </Link>
          </div>
        </div>
      </section>

      {/* Craft Pillars */}
      <section className="bg-white border-y border-[#e8e0d5] py-10 md:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mb-8 md:mb-10">
            <p className="uppercase tracking-[2px] text-[11px] font-medium text-[#8b5e3c]">
              How We Work
            </p>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-[#1e1e1e] mt-1.5">
              Materials and details we never rush
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {craftPillars.map((item) => (
              <div
                key={item.num}
                className="border-t-2 border-[#e8e0d5] pt-4 space-y-2"
              >
                <span className="text-xs font-mono font-semibold text-[#8b5e3c]">
                  {item.num}
                </span>
                <h3 className="text-base font-semibold text-[#1e1e1e]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#5c5147] leading-relaxed">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-16">
        <div className="bg-white border border-[#e8e0d5] rounded-2xl p-5 sm:p-10 grid lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-xl border border-[#e8e0d5] bg-[#FAF7F4]">
              <img
                src="/founder.jpg"
                alt="Ankit Nagar, Founder of Nestro"
                className="w-full h-[290px] sm:h-[380px] object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="uppercase tracking-[2px] text-[11px] font-medium text-[#8b5e3c]">
              Founder&apos;s Note
            </p>
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold text-[#1e1e1e]">
                Ankit Nagar
              </h2>
              <p className="text-sm text-[#8b5e3c] font-medium mt-0.5">
                Founder, Nestro
              </p>
            </div>

            <p className="text-sm md:text-base text-[#5c5147] leading-relaxed">
              &ldquo;We started Nestro to bridge traditional Indian craftsmanship
              and clean, everyday design. A sofa or dining table stays in your
              life for years — it deserves honest timber, careful upholstery,
              and a team that stands behind it.&rdquo;
            </p>

            <p className="text-sm md:text-base text-[#5c5147] leading-relaxed">
              From material sourcing to final doorstep assembly, our Jaipur
              studio oversees each batch personally so what arrives in your home
              matches what you fell in love with in our showroom.
            </p>

            <div className="pt-4 border-t border-[#efe7dd] grid grid-cols-3 gap-3 sm:gap-8 text-sm">
              <div>
                <p className="text-base sm:text-lg font-semibold text-[#1e1e1e]">2016</p>
                <p className="text-[11px] sm:text-xs text-[#6d5c4d]">Workshop Founded</p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-semibold text-[#1e1e1e]">Jaipur</p>
                <p className="text-[11px] sm:text-xs text-[#6d5c4d]">Flagship &amp; Studio</p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-semibold text-[#1e1e1e]">5,000+</p>
                <p className="text-[11px] sm:text-xs text-[#6d5c4d]">Homes Furnished</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
