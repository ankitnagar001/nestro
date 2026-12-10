import Link from 'next/link'
import React from 'react'

export default function Category({ item, img, slug }) {
    const href = slug ? `/store?category=${slug}` : '/store';

    return (
        <Link href={href} className="group flex flex-col items-center justify-center py-2">
            <div
                className="
                    w-[68px] h-[68px]
                    sm:w-22 sm:h-22
                    md:w-24 md:h-24
                    bg-white overflow-hidden rounded-full shadow-sm border border-[#e8e0d5]
                    transition-all duration-300
                    group-hover:ring-2 group-hover:ring-[#8b5e3c]
                    group-hover:-translate-y-1
                "
            >
                <img
                    src={img || "/product-fallback.svg"}
                    alt={item}
                    className="w-full h-full object-cover"
                />
            </div>

            <div className="text-center mt-2.5 px-1">
                <h3 className="text-xs sm:text-sm font-semibold text-[#1e1e1e] group-hover:text-[#8b5e3c] transition-colors line-clamp-1">
                    {item}
                </h3>
                <p className="text-[10px] sm:text-[11px] text-gray-500 mt-0.5">
                    Explore
                </p>
            </div>
        </Link>
    )
}
