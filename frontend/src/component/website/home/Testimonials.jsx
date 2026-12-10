import React from "react";

const testimonials = [
  {
    id: 1,
    name: "Aarav Mehta",
    location: "Mumbai",
    rating: 5,
    text: "The walnut console and sofa transformed our living room. Build quality feels genuinely heirloom-grade.",
  },
  {
    id: 2,
    name: "Priya Kapoor",
    location: "Bengaluru",
    rating: 5,
    text: "White glove delivery was seamless—the team assembled everything neatly and the fabric finish is gorgeous.",
  },
  {
    id: 3,
    name: "Rohan Sharma",
    location: "Jaipur",
    rating: 5,
    text: "Minimalist Scandinavian lines with sturdy Indian craftsmanship. Worth every rupee.",
  },
];

export default function Testimonials() {
  return (
    <section>
      <div className="mb-6">
        <p className="text-[11px] tracking-[1.8px] uppercase text-[#8b5e3c] mb-1">
          Reviews
        </p>
        <h2 className="text-2xl md:text-3xl font-normal text-[#1e1e1e]">
          What Our Customers Say
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="bg-white border border-[#e8e0d5] rounded-xl p-6 flex flex-col gap-4 hover:shadow-md transition-shadow"
          >
            <div className="text-[#c6a27e] text-sm tracking-widest">
              {"★".repeat(t.rating)}
            </div>
            <p className="text-sm text-[#1e1e1e] italic leading-relaxed">
              &ldquo;{t.text}&rdquo;
            </p>
            <div className="mt-auto pt-3 border-t border-[#e8e0d5]">
              <p className="text-sm font-medium text-[#1e1e1e]">{t.name}</p>
              <p className="text-xs text-[#6b7280]">{t.location}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
