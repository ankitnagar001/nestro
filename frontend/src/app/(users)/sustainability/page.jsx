import Link from "next/link";
import React from "react";
import { FaLeaf, FaTree, FaHandsHelping } from "react-icons/fa";

export default function SustainabilityPage() {
  return (
    <div className="bg-[#FAF7F4] min-h-screen py-10 px-4 sm:px-6 font-inter">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="bg-[#2c2016] text-white rounded-2xl p-6 sm:p-10">
          <p className="uppercase text-[11px] tracking-[2px] text-[#c6a27e]">
            Conscious Craft
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold mt-2">
            Sustainability at Nestro
          </h1>
          <p className="text-sm text-white/70 mt-3 max-w-2xl">
            Furniture built to outlast trends — responsibly sourced timber, low-VOC finishes, and fair artisan livelihoods.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-[#e8e0d5] rounded-2xl p-6 space-y-2">
            <FaTree className="text-[#8b5e3c]" size={22} />
            <h2 className="font-semibold text-[#1e1e1e]">Certified Timber</h2>
            <p className="text-xs sm:text-sm text-gray-600">
              100% of our teak, ash, and oak comes from responsibly managed forestry partners.
            </p>
          </div>
          <div className="bg-white border border-[#e8e0d5] rounded-2xl p-6 space-y-2">
            <FaLeaf className="text-[#8b5e3c]" size={22} />
            <h2 className="font-semibold text-[#1e1e1e]">Water-Based Finishes</h2>
            <p className="text-xs sm:text-sm text-gray-600">
              Zero harsh chemical odors — safe indoor air quality for families and pets.
            </p>
          </div>
          <div className="bg-white border border-[#e8e0d5] rounded-2xl p-6 space-y-2">
            <FaHandsHelping className="text-[#8b5e3c]" size={22} />
            <h2 className="font-semibold text-[#1e1e1e]">Artisan Workshops</h2>
            <p className="text-xs sm:text-sm text-gray-600">
              Direct partnerships with Jodhpur woodworking guilds ensuring fair wages and safe studios.
            </p>
          </div>
        </div>

        <div className="text-center pt-2">
          <Link
            href="/store"
            className="inline-block bg-[#8b5e3c] text-white px-6 py-3 rounded-lg text-sm font-medium hover:opacity-90"
          >
            Explore Crafted Furniture
          </Link>
        </div>
      </div>
    </div>
  );
}
