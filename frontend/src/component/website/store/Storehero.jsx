import Link from 'next/link'
import React from 'react'
import { FaLongArrowAltRight } from 'react-icons/fa'

export default function StoreHero() {
  return (
    <div className='p-4 sm:p-8 lg:py-10 lg:px-[52px] rounded-2xl bg-[#2c2016] text-white overflow-hidden'>

      <div className='flex flex-col-reverse lg:flex-row gap-5 sm:gap-7 lg:gap-8 lg:justify-between lg:items-center'>

        {/* Left Side Content */}
        <div className='w-full lg:max-w-[55%]'>

          <div className='text-[#c6a27e] text-[10px] sm:text-xs tracking-[2px] uppercase'>
            New Collection — SS 2026
          </div>

          <h1 className='text-2xl sm:text-[28px] lg:text-[32px] leading-tight mt-2 mb-3'>
            Modern Living{" "}
            <span className='text-[#d6bfa7] italic block sm:inline'>
              Collection
            </span>
          </h1>

          <p className='text-xs sm:text-[13px] text-white/60 leading-relaxed max-w-[520px]'>
            Timeless furniture crafted for elegant spaces. Designed with intention, built to endure.
          </p>

          {/* CTA */}
          <div className='mt-5 sm:mt-6'>
            <Link
              href="#store-products"
              className="font-inter cursor-pointer bg-[#8b5e3c] text-[#FFF8F3] tracking-[1px] py-2.5 px-5 text-xs sm:text-sm inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-md hover:bg-[#734b2e] transition"
            >
              Shop Collection <FaLongArrowAltRight />
            </Link>
          </div>
        </div>

        {/* Right Side Image */}
        <div className='w-full lg:w-[42%] h-[170px] sm:h-[240px] lg:h-[260px] overflow-hidden rounded-xl'>
          <img
            src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80"
            data-fallback="/banner-fallback.svg"
            alt="Modern Living Collection"
            className='w-full h-full object-cover'
          />
        </div>

      </div>
    </div>
  )
}