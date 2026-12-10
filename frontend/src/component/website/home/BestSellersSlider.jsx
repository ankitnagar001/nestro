"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, FreeMode, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import Card from "./Card";

export default function BestSellersSlider({ products = [] }) {
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  return (
    <section>
      <p className="uppercase text-[11px] tracking-[1.5px] text-[#8b5e3c]">
        Handpicked for you
      </p>
      <div className="flex justify-between items-center mt-1 mb-5">
        <h2 className="text-2xl md:text-3xl font-normal text-[#1e1e1e]">
          Best Sellers
        </h2>

        <div className="flex items-center gap-3">
          {products.length > 2 && (
            <div className="hidden sm:flex items-center gap-2">
              <button
                ref={prevRef}
                type="button"
                aria-label="Previous products"
                className="w-8 h-8 rounded-full border border-[#e8e0d5] bg-white hover:border-[#8b5e3c] text-[#8b5e3c] flex items-center justify-center transition cursor-pointer"
              >
                <FaChevronLeft size={12} />
              </button>
              <button
                ref={nextRef}
                type="button"
                aria-label="Next products"
                className="w-8 h-8 rounded-full border border-[#e8e0d5] bg-white hover:border-[#8b5e3c] text-[#8b5e3c] flex items-center justify-center transition cursor-pointer"
              >
                <FaChevronRight size={12} />
              </button>
            </div>
          )}

          <Link
            href="/store"
            className="text-[13px] text-[#8b5e3c] border-b border-[#c6a27e] pb-px hover:opacity-80"
          >
            View all
          </Link>
        </div>
      </div>

      {products.length > 0 ? (
        <Swiper
          modules={[Autoplay, FreeMode, Navigation]}
          freeMode={true}
          spaceBetween={12}
          slidesPerView={2.15}
          autoplay={{ delay: 3500, disableOnInteraction: true }}
          navigation={{
            prevEl: prevRef.current,
            nextEl: nextRef.current,
          }}
          onBeforeInit={(swiper) => {
            swiper.params.navigation.prevEl = prevRef.current;
            swiper.params.navigation.nextEl = nextRef.current;
          }}
          breakpoints={{
            640: { slidesPerView: 3.15, spaceBetween: 16 },
            1024: { slidesPerView: 4, spaceBetween: 20 },
          }}
          className="w-full"
        >
          {products.map((item) => (
            <SwiperSlide key={item._id} className="h-auto">
              <Card product={item} />
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <div className="bg-white border border-[#e8e0d5] rounded-2xl p-10 text-center text-gray-500">
          <p className="text-sm">
            No products available yet. Add products from the Admin Panel.
          </p>
        </div>
      )}
    </section>
  );
}
