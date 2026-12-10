"use client";
import React from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import client from "@/utils/helper";
import { addTocart, setCart } from "@/redux/features/cartSlice";

export default function Card({ product, name, img, price, originalPrice, category, id }) {
  const dispatch = useDispatch();

  const prodId = product?._id || id;
  const prodName = product?.name || name;
  const prodImg = product?.thumbnail || img || "/product-fallback.svg";
  const salePrice = Number(product?.salePrice ?? price ?? 0);
  const origPrice = Number(product?.originalPrice ?? originalPrice ?? 0);
  const catName = product?.categoryId?.name || category || "Nestro";
  const discount =
    product?.discount ||
    (origPrice > salePrice ? Math.round(((origPrice - salePrice) / origPrice) * 100) : 0);
  const outOfStock = product?.stock === false;

  const handleAddToBag = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!prodId) return;
    if (outOfStock) {
      toast.error("This product is currently out of stock");
      return;
    }

    const user = localStorage.getItem("user");
    if (user) {
      try {
        const res = await client.post("/cart/add", {
          userId: user,
          pid: prodId,
          qty: 1,
        });
        if (res.data.success) {
          const latest_cart = res.data.latest_cart || [];
          let OrignalTotal = 0;
          let finalTotal = 0;
          const new_cart = latest_cart
            .filter((i) => i.pid)
            .map((entry) => {
              OrignalTotal += entry.pid.originalPrice * entry.qty;
              finalTotal += entry.pid.salePrice * entry.qty;
              return {
                id: entry.pid._id,
                name: entry.pid.name,
                salePrice: entry.pid.salePrice,
                originalPrice: entry.pid.originalPrice,
                thumbnail: entry.pid.thumbnail,
                qty: entry.qty,
              };
            });
          dispatch(setCart({ items: new_cart, OrignalTotal, finalTotal }));
        }
      } catch {
        toast.error("Could not add item to bag");
        return;
      }
    } else {
      dispatch(
        addTocart({
          id: prodId,
          name: prodName,
          salePrice,
          originalPrice: origPrice,
          thumbnail: prodImg,
          qty: 1,
        })
      );
    }

    toast.success("Added to bag");
  };

  return (
    <div className="bg-white rounded-xl border border-[#e8e0d5] overflow-hidden flex flex-col h-full hover:shadow-md transition">
      <Link
        href={prodId ? `/store/product_deatils/${prodId}` : "/store"}
        className="relative block h-40 sm:h-52 bg-[#F0EBE3] overflow-hidden"
      >
        <img
          src={prodImg}
          alt={prodName}
          className="w-full h-full object-cover hover:scale-105 transition duration-300"
        />
        <span className="absolute bottom-2 left-2 bg-white/95 px-1.5 py-0.5 rounded text-[10px] font-semibold text-gray-800 shadow-sm">
          4.8 <span className="text-emerald-600">★</span>
        </span>
      </Link>

      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between gap-2 font-inter">
        <Link href={prodId ? `/store/product_deatils/${prodId}` : "/store"}>
          <p className="text-[11px] font-bold text-gray-900 uppercase truncate">
            {catName}
          </p>
          <p className="text-xs text-gray-600 line-clamp-1 mt-0.5">{prodName}</p>
          <div className="flex items-center flex-wrap gap-1.5 mt-1">
            {origPrice > salePrice && (
              <span className="text-[11px] text-gray-400 line-through">
                ₹{origPrice.toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-xs sm:text-sm font-bold text-gray-900">
              ₹{salePrice.toLocaleString("en-IN")}
            </span>
            {discount > 0 && (
              <span className="text-[10px] font-semibold text-[#8b5e3c]">
                {discount}% OFF
              </span>
            )}
          </div>
        </Link>

        <button
          type="button"
          onClick={handleAddToBag}
          disabled={outOfStock}
          className="w-full py-1.5 sm:py-2 rounded-lg border border-[#8b5e3c] text-[#8b5e3c] hover:bg-[#8b5e3c] hover:text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
        >
          {outOfStock ? "Out of Stock" : "Add to Bag"}
        </button>
      </div>
    </div>
  );
}
