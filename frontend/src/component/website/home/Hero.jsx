"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { FaLongArrowAltRight } from "react-icons/fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const slides = [
  {
    id: 1,
    tag: "Summer Collection 2026",
    title: "Where Comfort Meets",
    accent: "Craft",
    description:
      "Scandinavian-inspired furniture for modern living. Curated pieces that endure seasons.",
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1600&auto=format&fit=crop&q=80",
    ctaText: "Shop Collection",
    ctaHref: "/store",
    secondaryText: "Our Story",
    secondaryHref: "/about",
  },
  {
    id: 2,
    tag: "Limited Edition",
    title: "Minimalist",
    accent: "Elegance",
    description:
      "Where form meets function. Handcrafted silhouettes that transform your space into a sanctuary.",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600&auto=format&fit=crop&q=80",
    ctaText: "Explore Store",
    ctaHref: "/store?sort=featured",
    secondaryText: "View Lookbook",
    secondaryHref: "/store",
  },
  {
    id: 3,
    tag: "Handcrafted Solid Wood",
    title: "Sustainable",
    accent: "Luxury",
    description:
      "Premium heirloom furniture crafted from responsibly sourced teak, oak, and natural linen.",
    image:
      "https://images.unsplash.com/photo-1540574163026-643ea20ade25?w=1600&auto=format&fit=crop&q=80",
    ctaText: "Browse New Arrivals",
    ctaHref: "/store?sort=newest",
    secondaryText: "Contact Us",
    secondaryHref: "/contact",
  },
];

export default function Hero() {
  const swiperRef = useRef(null);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden bg-[#2c2016]">
      <Swiper
        modules={[Autoplay, Pagination, EffectFade]}
        effect="fade"
        loop={true}
        autoplay={{ delay: 4500, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        className="nestro-hero-swiper w-full min-h-[380px] sm:min-h-[420px] lg:h-[440px]"
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative w-full min-h-[380px] sm:min-h-[420px] lg:h-[440px]">
              <img
                src={slide.image}
                data-fallback="/banner-fallback.svg"
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1a1208]/95 via-[#1a1208]/75 to-[#1a1208]/25" />

              <div className="relative z-10 h-full min-h-[380px] sm:min-h-[420px] flex flex-col justify-center px-6 sm:px-12 lg:px-16 max-w-[640px] pt-10 pb-14">
                <span className="uppercase text-[10px] sm:text-xs font-medium tracking-[2px] text-[#c6a27e]">
                  {slide.tag}
                </span>

                <h1 className="text-white text-3xl sm:text-4xl lg:text-[46px] leading-tight mt-3">
                  {slide.title}{" "}
                  <span className="italic text-[#d6bfa7]">{slide.accent}</span>
                </h1>

                <p className="text-xs sm:text-base text-white/65 mt-3 sm:mt-4 leading-relaxed max-w-[500px]">
                  {slide.description}
                </p>

                <div className="flex flex-col sm:flex-row gap-3 mt-6 sm:mt-8">
                  <Link
                    href={slide.ctaHref}
                    className="cursor-pointer bg-[#8b5e3c] hover:bg-[#734b2e] transition text-[#FFF8F3] tracking-[1px] py-2.5 sm:py-3 px-6 text-xs sm:text-sm flex items-center justify-center gap-2 rounded-sm"
                  >
                    {slide.ctaText} <FaLongArrowAltRight />
                  </Link>

                  <Link
                    href={slide.secondaryHref}
                    className="cursor-pointer border border-[rgba(198,162,126,0.5)] hover:bg-white/10 transition text-[#FFF8F3] tracking-[1px] py-2.5 sm:py-3 px-6 text-xs sm:text-sm rounded-sm text-center"
                  >
                    {slide.secondaryText}
                  </Link>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Clean Custom Controls (Bottom Right, never overlapping copy) */}
      <div className="hidden sm:flex items-center gap-2 absolute bottom-5 right-6 z-20">
        <button
          type="button"
          onClick={() => swiperRef.current?.slidePrev()}
          aria-label="Previous slide"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#8b5e3c] border border-white/20 text-white backdrop-blur-md flex items-center justify-center transition cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => swiperRef.current?.slideNext()}
          aria-label="Next slide"
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#8b5e3c] border border-white/20 text-white backdrop-blur-md flex items-center justify-center transition cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
