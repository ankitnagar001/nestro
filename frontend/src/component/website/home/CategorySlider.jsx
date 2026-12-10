"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import Category from "./Category";

export default function CategorySlider({ categories = [] }) {
  if (!categories.length) return null;

  return (
    <section>
      <div className="flex justify-between items-end mb-4">
        <div>
          <p className="uppercase text-[11px] tracking-[1.5px] text-[#8b5e3c]">
            Browse
          </p>
          <h2 className="text-xl sm:text-2xl font-normal  text-[#1e1e1e]">
            Shop by Category
          </h2>
        </div>
      </div>

      <Swiper
        modules={[FreeMode, Autoplay]}
        freeMode={true}
        centerInsufficientSlides={true}
        spaceBetween={8}
        slidesPerView={3.4}
        breakpoints={{
          480: { slidesPerView: 4.3, spaceBetween: 12 },
          768: { slidesPerView: 6, spaceBetween: 18 },
          1024: { slidesPerView: 8, spaceBetween: 20 },
        }}
        className="w-full py-2"
      >
        {categories.map((item) => (
          <SwiperSlide key={item._id}>
            <Category item={item.name} img={item.img} slug={item.slug} />
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
