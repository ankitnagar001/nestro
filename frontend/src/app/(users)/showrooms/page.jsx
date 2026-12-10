import Link from "next/link";
import React from "react";
import { FaMapMarkerAlt, FaClock, FaPhoneAlt } from "react-icons/fa";

const studios = [
  {
    city: "Jaipur (Flagship)",
    address: "MI Road, Panch Batti, Jaipur, Rajasthan 302001",
    hours: "Mon – Sat: 10:00 AM – 7:30 PM",
    phone: "+91 98765 43210",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
  },
  {
    city: "Bengaluru Studio",
    address: "100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038",
    hours: "Tue – Sun: 10:30 AM – 8:00 PM",
    phone: "+91 98765 43211",
    image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80",
  },
  {
    city: "Mumbai Experience Center",
    address: "Raghuvanshi Mills, Lower Parel, Mumbai, Maharashtra 400013",
    hours: "Tue – Sun: 11:00 AM – 8:00 PM",
    phone: "+91 98765 43212",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
  },
];

export default function ShowroomsPage() {
  return (
    <div className="bg-[#FAF7F4] min-h-screen py-10 px-4 sm:px-6 font-inter">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="bg-[#2c2016] text-white rounded-2xl p-6 sm:p-10">
          <p className="uppercase text-[11px] tracking-[2px] text-[#c6a27e]">
            Visit Us
          </p>
          <h1 className="text-2xl sm:text-4xl font-semibold mt-2">
            Nestro Showrooms
          </h1>
          <p className="text-sm text-white/70 mt-3 max-w-2xl">
            Experience our solid wood joinery, linen textures, and curated room setups in person.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {studios.map((s) => (
            <div key={s.city} className="bg-white border border-[#e8e0d5] rounded-2xl overflow-hidden flex flex-col">
              <img src={s.image} alt={s.city} className="h-48 w-full object-cover" />
              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                <div className="space-y-2.5">
                  <h2 className="text-lg font-semibold text-[#1e1e1e]">{s.city}</h2>
                  <p className="text-xs text-gray-600 flex items-start gap-2">
                    <FaMapMarkerAlt className="text-[#8b5e3c] mt-0.5 shrink-0" />
                    <span>{s.address}</span>
                  </p>
                  <p className="text-xs text-gray-600 flex items-center gap-2">
                    <FaClock className="text-[#8b5e3c] shrink-0" />
                    <span>{s.hours}</span>
                  </p>
                  <p className="text-xs text-gray-600 flex items-center gap-2">
                    <FaPhoneAlt className="text-[#8b5e3c] shrink-0" />
                    <span>{s.phone}</span>
                  </p>
                </div>

                <Link
                  href="/contact"
                  className="text-center bg-[#8b5e3c] text-white py-2 rounded-lg text-xs font-semibold hover:opacity-90"
                >
                  Book a Private Consultation
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
