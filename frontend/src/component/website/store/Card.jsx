import React from "react";
import BtnUi from "../ui/BtnUi";
import Link from "next/link";

export default function Card({
  name,
  price,
  originalPrice,
  discount,
  category,
  img,
  id,
  product,
}) {
  const sale = price ?? product?.salePrice ?? 0;
  const orig = originalPrice ?? product?.originalPrice ?? 0;
  const disc =
    discount ??
    product?.discount ??
    (orig > sale ? Math.round(((orig - sale) / orig) * 100) : 0);
  const cat = category || product?.categoryId?.name || "Furniture";

  return (
    <div className="group w-full transition-all duration-200 hover:shadow-xl rounded-2xl overflow-hidden bg-white border border-[#e8e0d5] flex flex-col">
      <div className="relative w-full h-40 sm:h-56 md:h-60 overflow-hidden bg-[#F0EBE3]">
        <Link href={`/store/product_deatils/${id}`} className="block w-full h-full">
          <img
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            src={img || "/product-fallback.svg"}
            alt={name}
          />
        </Link>
        {disc > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-[#8b5e3c] text-white text-[9px] sm:text-[10px] font-medium px-2 py-0.5 rounded-full">
            {disc}% OFF
          </span>
        )}
        {product?.stock === false && (
          <span className="absolute top-2.5 right-2.5 bg-red-600 text-white text-[9px] sm:text-[10px] font-medium px-2 py-0.5 rounded-full">
            Out of Stock
          </span>
        )}
        <BtnUi product={product} />
      </div>

      <div className="p-2.5 sm:p-3.5 font-inter flex flex-col gap-1 flex-1">
        <Link href={`/store/product_deatils/${id}`} className="block space-y-0.5">
          <p className="uppercase text-[9px] sm:text-[10px] tracking-[1.5px] text-[#6b7280]">
            {cat}
          </p>
          <div className="text-[12px] sm:text-[14px] font-semibold text-[#1e1e1e] line-clamp-1">
            {name}
          </div>
        </Link>

        <div className="flex items-center justify-between gap-2 mt-auto pt-1">
          <Link
            href={`/store/product_deatils/${id}`}
            className="flex items-center flex-wrap gap-1.5 sm:gap-2 text-[12px] sm:text-[14px] min-w-0"
          >
            <p className="font-semibold text-[#1e1e1e]">
              ₹{Number(sale).toLocaleString("en-IN")}
            </p>
            {orig > sale && (
              <p className="text-[11px] sm:text-[12px] line-through text-[#6b7280]">
                ₹{Number(orig).toLocaleString("en-IN")}
              </p>
            )}
          </Link>

          <BtnUi product={product} variant="icon" className="md:hidden" />
        </div>
      </div>
    </div>
  );
}
