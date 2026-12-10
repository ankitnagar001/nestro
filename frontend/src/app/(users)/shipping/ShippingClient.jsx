"use client";

import Link from "next/link";
import React, { useState } from "react";
import {
  FaBoxOpen,
  FaCheckCircle,
  FaChevronDown,
  FaClock,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaTools,
  FaTruck,
} from "react-icons/fa";
import { addDays, format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";

const steps = [
  {
    num: "01",
    title: "Workshop Inspection",
    desc: "Every joint, polish coat, and upholstery stitch is inspected before leaving our Jodhpur studio.",
  },
  {
    num: "02",
    title: "Multi-Layer Crating",
    desc: "Foam-wrapped corners, moisture barriers, and custom wooden crates protect pieces in transit.",
  },
  {
    num: "03",
    title: "Scheduled Delivery Slot",
    desc: "Our logistics team calls 24 hours ahead to confirm a convenient 2-hour delivery window.",
  },
  {
    num: "04",
    title: "In-Room Assembly",
    desc: "Trained technicians unpack, assemble in your room of choice, and clear away all packaging.",
  },
];

const shippingTiers = [
  {
    type: "Ready-to-Ship Furniture",
    dispatch: "Within 48 hours",
    eta: "4 – 7 business days",
    assembly: "Included (Orders ₹50k+)",
    cost: "Free ≥ ₹50,000 (else ₹499)",
  },
  {
    type: "Made-to-Order / Custom Finish",
    dispatch: "10 – 14 business days",
    eta: "14 – 21 business days",
    assembly: "Free White-Glove Included",
    cost: "Free ≥ ₹50,000 (else ₹499)",
  },
  {
    type: "Decor & Accent Pieces",
    dispatch: "Within 24 hours",
    eta: "3 – 5 business days",
    assembly: "No assembly required",
    cost: "Free ≥ ₹50,000 (else ₹499)",
  },
];

const faqs = [
  {
    q: "What if there is no service elevator in my building?",
    a: "Ground-to-2nd floor staircase carry is included in our standard delivery. For 3rd floor and above without an elevator, please mention it at checkout or contact support so our team brings extra crew.",
  },
  {
    q: "Can I reschedule my delivery date after placing an order?",
    a: "Yes. You can reschedule up to 24 hours before your assigned slot at no extra charge. We can even hold your order at our hub for up to 10 days if your home is still getting ready.",
  },
  {
    q: "What happens if an item arrives with transit damage?",
    a: "Please share photos with our team within 48 hours of delivery via the Contact page. We arrange a free repair or full replacement immediately.",
  },
  {
    q: "How do I track my active order?",
    a: "Log in to your Nestro account and visit My Profile → My Orders to view live order confirmation, dispatch, and delivery status.",
  },
];

export default function ShippingClient() {
  const [pincode, setPincode] = useState("302001");
  const [orderType, setOrderType] = useState("standard");
  const [estimate, setEstimate] = useState({
    pin: "302001",
    zone: "Rajasthan / North Hub",
    eta: "3 – 5 business days",
    whiteGlove: true,
  });
  const [deliveryWindow, setDeliveryWindow] = useState(() => ({
    from: addDays(new Date(), 3),
    to: addDays(new Date(), 6),
  }));
  const [openFaq, setOpenFaq] = useState(0);

  const checkPincode = (e) => {
    e.preventDefault();
    const clean = pincode.trim();
    if (!/^\d{6}$/.test(clean)) {
      toast.error("Please enter a valid 6-digit Indian pincode");
      return;
    }

    let zone = "Pan-India Express Network";
    let eta = orderType === "custom" ? "15 – 20 business days" : "5 – 7 business days";

    if (clean.startsWith("30")) {
      zone = "Jaipur Flagship Hub";
      eta = orderType === "custom" ? "12 – 15 business days" : "2 – 4 business days";
    } else if (/^(11|40|56|50|60|70)/.test(clean)) {
      zone = "Metro White-Glove Zone";
      eta = orderType === "custom" ? "14 – 18 business days" : "4 – 6 business days";
    }

    setEstimate({ pin: clean, zone, eta, whiteGlove: true });
    toast.success(`Delivery available for ${clean}`);
  };

  return (
    <div className="bg-[#FAF7F4] min-h-screen font-inter">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-10 sm:space-y-12">
        {/* Hero Section (Nestro padded card layout, responsive mobile-first) */}
        <section className="p-4 sm:p-8 lg:py-10 lg:px-[52px] rounded-2xl bg-[#2c2016] text-white overflow-hidden">
          <div className="flex flex-col-reverse lg:flex-row gap-6 lg:gap-10 lg:justify-between lg:items-center">
            {/* Left Content */}
            <div className="w-full lg:max-w-[56%]">
              <span className="inline-block text-[10px] sm:text-xs uppercase tracking-[2px] text-[#c6a27e] font-medium">
                White-Glove Logistics
              </span>

              <h1 className="text-2xl sm:text-3xl lg:text-[38px] font-normal leading-tight mt-2 mb-3">
                Delivered to your room,{" "}
                <span className="italic text-[#d6bfa7] block sm:inline">
                  assembled with care
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-white/65 max-w-xl leading-relaxed">
                From solid-wood crating in Jodhpur to full in-room placement across India — every Nestro delivery is insured, scheduled around you, and free above ₹50,000.
              </p>

              {/* Mini Stats */}
              <div className="grid grid-cols-3 gap-4 sm:gap-8 mt-6 pt-5 border-t border-white/10 max-w-md">
                <div>
                  <p className="text-base sm:text-xl font-semibold text-[#d6bfa7]">₹50,000+</p>
                  <p className="text-[10px] uppercase tracking-[1.2px] text-white/45 mt-0.5">
                    Free Shipping
                  </p>
                </div>
                <div>
                  <p className="text-base sm:text-xl font-semibold text-[#d6bfa7]">5–7 Days</p>
                  <p className="text-[10px] uppercase tracking-[1.2px] text-white/45 mt-0.5">
                    Express Transit
                  </p>
                </div>
                <div>
                  <p className="text-base sm:text-xl font-semibold text-[#d6bfa7]">100%</p>
                  <p className="text-[10px] uppercase tracking-[1.2px] text-white/45 mt-0.5">
                    Insured Care
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <a
                  href="#pincode-checker"
                  className="bg-[#8b5e3c] hover:bg-[#734b2e] transition text-white px-5 py-2.5 rounded-md text-xs sm:text-sm font-medium text-center"
                >
                  Check Delivery Pincode
                </a>
                <Link
                  href="/profile"
                  className="border border-[#c6a27e]/50 hover:bg-white/10 transition text-[#d6bfa7] px-5 py-2.5 rounded-md text-xs sm:text-sm font-medium text-center"
                >
                  Track My Order
                </Link>
              </div>
            </div>

            {/* Right Image */}
            <div className="w-full lg:w-[42%] h-[190px] sm:h-[260px] lg:h-[300px] overflow-hidden rounded-xl bg-[#1a1208]">
              <img
                src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80"
                alt="Nestro White-Glove Furniture Delivery"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>

        {/* Pincode Estimator + Key Highlights */}
        <section id="pincode-checker" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Pincode Card */}
          <div className="lg:col-span-5 bg-white border border-[#e8e0d5] rounded-2xl p-5 sm:p-7 shadow-sm">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-lg bg-[#F5EDE4] text-[#8b5e3c] flex items-center justify-center">
                <FaMapMarkerAlt size={15} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-[#1e1e1e]">
                  Delivery Estimator
                </h2>
                <p className="text-xs text-gray-500">Check ETA &amp; assembly availability</p>
              </div>
            </div>

            <form onSubmit={checkPincode} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Delivery Pincode
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    placeholder="e.g. 302001"
                    className="flex-1 border border-[#e8e0d5] bg-[#FAF7F4] rounded-lg px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                  />
                  <button
                    type="submit"
                    className="bg-[#8b5e3c] hover:bg-[#734b2e] text-white px-5 py-2.5 rounded-lg text-xs sm:text-sm font-medium cursor-pointer transition"
                  >
                    Check
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Order Category
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setOrderType("standard")}
                    className={`py-2 px-3 rounded-lg border font-medium cursor-pointer transition ${
                      orderType === "standard"
                        ? "border-[#8b5e3c] bg-[#F5EDE4] text-[#8b5e3c]"
                        : "border-[#e8e0d5] text-gray-600"
                    }`}
                  >
                    In-Stock Furniture
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType("custom")}
                    className={`py-2 px-3 rounded-lg border font-medium cursor-pointer transition ${
                      orderType === "custom"
                        ? "border-[#8b5e3c] bg-[#F5EDE4] text-[#8b5e3c]"
                        : "border-[#e8e0d5] text-gray-600"
                    }`}
                  >
                    Custom Crafted
                  </button>
                </div>
              </div>
            </form>

            {estimate && (
              <div className="mt-5 p-4 rounded-xl bg-[#FAF7F4] border border-[#e8e0d5] space-y-2 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Service Zone ({estimate.pin})</span>
                  <span className="font-semibold text-[#1e1e1e]">{estimate.zone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Estimated Arrival</span>
                  <span className="font-semibold text-emerald-700">{estimate.eta}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">White-Glove Assembly</span>
                  <span className="font-medium text-[#8b5e3c] inline-flex items-center gap-1">
                    <FaCheckCircle size={12} /> Available
                  </span>
                </div>
                {deliveryWindow?.from && (
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#e8e0d5]">
                    <span className="text-gray-500">Selected Slot</span>
                    <span className="font-semibold text-[#2c2016]">
                      {format(deliveryWindow.from, "MMM d")}
                      {deliveryWindow.to
                        ? ` – ${format(deliveryWindow.to, "MMM d, yyyy")}`
                        : ""}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Interactive 2-Month Shadcn Delivery Schedule Calendar */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-[#e8e0d5] rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#1e1e1e]">
                    Schedule Delivery Window
                  </h3>
                  <p className="text-xs text-gray-500">
                    Choose your preferred delivery &amp; white-glove assembly dates
                  </p>
                </div>
                {deliveryWindow?.from && (
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#F5EDE4] text-[#8b5e3c] self-start sm:self-auto">
                    {format(deliveryWindow.from, "dd MMM")}
                    {deliveryWindow.to ? ` – ${format(deliveryWindow.to, "dd MMM")}` : ""}
                  </span>
                )}
              </div>
              <div className="flex justify-center overflow-x-auto no-scrollbar">
                <Calendar
                  mode="range"
                  selected={deliveryWindow}
                  onSelect={setDeliveryWindow}
                  numberOfMonths={2}
                  disabled={{ before: addDays(new Date(), 1) }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <PromiseCard
              icon={<FaTruck />}
              title="Free Delivery ≥ ₹50,000"
              desc="Zero delivery charges on orders of ₹50,000 or more. Flat ₹499 fee on smaller orders across India."
            />
            <PromiseCard
              icon={<FaTools />}
              title="Complimentary Assembly"
              desc="Beds, dining sets, and wardrobes are assembled in your home by trained Nestro technicians."
            />
            <PromiseCard
              icon={<FaShieldAlt />}
              title="100% Transit Insurance"
              desc="Every shipment is insured end-to-end. Any transit issue is repaired or replaced free of cost."
            />
            <PromiseCard
              icon={<FaClock />}
              title="Flexible Scheduling"
              desc="Choose a delivery slot that suits your week — or hold dispatch for up to 10 days during renovation."
            />
            </div>
          </div>
        </section>

        {/* 4-Step Delivery Journey */}
        <section>
          <div className="mb-6">
            <p className="uppercase text-[11px] tracking-[1.6px] text-[#8b5e3c]">
              Step-by-Step
            </p>
            <h2 className="text-2xl sm:text-3xl font-normal text-[#1e1e1e] mt-1">
              How Your Order Travels
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((s) => (
              <div
                key={s.num}
                className="bg-white border border-[#e8e0d5] rounded-2xl p-5 flex flex-col justify-between gap-3 hover:shadow-sm transition"
              >
                <span className="text-xs font-bold tracking-widest text-[#8b5e3c] bg-[#F5EDE4] w-fit px-2.5 py-1 rounded-full">
                  STEP {s.num}
                </span>
                <div>
                  <h3 className="font-semibold text-[#1e1e1e] text-base">{s.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Shipping Tiers & Timelines */}
        <section className="bg-white border border-[#e8e0d5] rounded-2xl p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-semibold text-[#1e1e1e]">
                Dispatch &amp; Delivery Timelines
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Transparent timelines by product category
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#8b5e3c] bg-[#F5EDE4] px-3 py-1.5 rounded-full w-fit font-medium">
              <FaBoxOpen size={12} /> Cash on Delivery Available
            </span>
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#FAF7F4] text-gray-600 text-xs uppercase">
                  <th className="p-3.5 text-left rounded-l-lg">Order Type</th>
                  <th className="p-3.5 text-left">Dispatch Time</th>
                  <th className="p-3.5 text-left">Estimated Delivery</th>
                  <th className="p-3.5 text-left">Assembly</th>
                  <th className="p-3.5 text-left rounded-r-lg">Shipping Fee</th>
                </tr>
              </thead>
              <tbody>
                {shippingTiers.map((tier) => (
                  <tr key={tier.type} className="border-t border-[#e8e0d5]">
                    <td className="p-3.5 font-semibold text-[#1e1e1e]">{tier.type}</td>
                    <td className="p-3.5 text-gray-600">{tier.dispatch}</td>
                    <td className="p-3.5 text-gray-600">{tier.eta}</td>
                    <td className="p-3.5 text-gray-600">{tier.assembly}</td>
                    <td className="p-3.5 font-medium text-[#8b5e3c]">{tier.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {shippingTiers.map((tier) => (
              <div
                key={tier.type}
                className="border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl p-4 space-y-2 text-xs"
              >
                <p className="font-semibold text-sm text-[#1e1e1e]">{tier.type}</p>
                <div className="flex justify-between">
                  <span className="text-gray-500">Dispatch</span>
                  <span className="font-medium">{tier.dispatch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Delivery ETA</span>
                  <span className="font-medium">{tier.eta}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Assembly</span>
                  <span className="font-medium">{tier.assembly}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Shipping Fee</span>
                  <span className="font-semibold text-[#8b5e3c]">{tier.cost}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Shipping FAQs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#1e1e1e] mb-3">
              Common Delivery Questions
            </h2>
            {faqs.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#e8e0d5] rounded-xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full flex justify-between items-center text-left p-4 sm:p-5 cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[#1e1e1e] pr-4">
                    {item.q}
                  </span>
                  <FaChevronDown
                    size={12}
                    className={`text-[#8b5e3c] shrink-0 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-4 sm:px-5 pb-4 text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Need Help CTA */}
          <div className="lg:col-span-5 bg-[#2c2016] text-white rounded-2xl p-6 sm:p-8 space-y-4">
            <p className="text-[11px] uppercase tracking-[2px] text-[#c6a27e]">
              Dedicated Support
            </p>
            <h3 className="text-xl sm:text-2xl font-normal leading-snug">
              Planning a full-home delivery or have tight stair access?
            </h3>
            <p className="text-xs sm:text-sm text-white/65 leading-relaxed">
              Share your doorway dimensions or preferred move-in date with our team and we&apos;ll coordinate custom white-glove placement.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/contact"
                className="bg-[#8b5e3c] hover:bg-[#734b2e] transition text-white px-5 py-2.5 rounded-lg text-xs font-semibold"
              >
                Talk to Logistics Team
              </Link>
              <Link
                href="/returns"
                className="border border-[#c6a27e]/40 hover:bg-white/10 transition text-[#d6bfa7] px-5 py-2.5 rounded-lg text-xs font-semibold"
              >
                View Return Policy
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function PromiseCard({ icon, title, desc }) {
  return (
    <div className="bg-white border border-[#e8e0d5] rounded-2xl p-5 flex flex-col gap-3 hover:shadow-sm transition">
      <div className="w-10 h-10 rounded-xl bg-[#F5EDE4] text-[#8b5e3c] flex items-center justify-center">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-[#1e1e1e] text-sm sm:text-base">{title}</h3>
        <p className="text-xs sm:text-sm text-gray-600 mt-1 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
