"use client";
import { addTocart, setCart } from "@/redux/features/cartSlice";
import client from "@/utils/helper";
import { Check, Loader2, ShoppingCart } from "lucide-react";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "sonner";

export default function BtnUi({ product, variant = "overlay", className = "" }) {
  const dispatch = useDispatch();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isOutOfStock = product?.stock === false;

  const addCartHandler = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product?._id || adding) return;
    if (isOutOfStock) {
      toast.error("This product is currently out of stock");
      return;
    }

    const user = localStorage.getItem("user");

    try {
      setAdding(true);
      if (user) {
        const cart_response = await client.post("/cart/add", {
          userId: user,
          pid: product._id,
          qty: 1,
        });

        if (cart_response.data.success) {
          const latest_cart = cart_response.data.latest_cart;
          let OrignalTotal = 0;
          let finalTotal = 0;
          const new_cart = latest_cart
            ?.filter((i) => i.pid)
            .map((item) => {
              OrignalTotal += item.pid.originalPrice * item.qty;
              finalTotal += item.pid.salePrice * item.qty;
              return {
                id: item.pid._id,
                name: item.pid.name,
                salePrice: item.pid.salePrice,
                originalPrice: item.pid.originalPrice,
                thumbnail: item.pid.thumbnail,
                qty: item.qty,
              };
            });

          dispatch(
            setCart({
              items: new_cart,
              OrignalTotal,
              finalTotal,
            })
          );
          setJustAdded(true);
          setTimeout(() => setJustAdded(false), 1200);
          toast.success("Added to cart");
        }
      } else {
        dispatch(
          addTocart({
            id: product._id,
            name: product.name,
            salePrice: product.salePrice,
            originalPrice: product.originalPrice,
            thumbnail: product.thumbnail,
            qty: 1,
          })
        );
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1200);
        toast.success("Added to cart");
      }
    } catch (err) {
      console.log(err);
      toast.error("Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={addCartHandler}
        disabled={adding || isOutOfStock}
        aria-label={isOutOfStock ? "Out of stock" : `Add ${product?.name || "item"} to cart`}
        title={isOutOfStock ? "Out of stock" : "Add to Cart"}
        className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-90 ${
          isOutOfStock
            ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
            : justAdded
            ? "bg-emerald-600 text-white shadow-xs"
            : "bg-[#FAF7F4] text-[#8b5e3c] border border-[#dfd2c3] hover:bg-[#2c2016] hover:text-white hover:border-[#2c2016] shadow-2xs"
        } ${className}`}
      >
        {adding ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : justAdded ? (
          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
        ) : (
          <ShoppingCart className="w-3.5 h-3.5" strokeWidth={2} />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={addCartHandler}
      disabled={adding}
      className={`cursor-pointer absolute bottom-0 text-[11px] font-inter uppercase tracking-[0.2em] left-0 w-full h-9 text-[#d6bfa7] bg-[rgba(44,32,22,0.9)] hidden md:flex items-center justify-center translate-y-full group-hover:translate-y-0 transition-all duration-300 ${className}`}
    >
      {isOutOfStock ? "Out of Stock" : adding ? "Adding..." : "Add to Cart"}
    </button>
  );
}
