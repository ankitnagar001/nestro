import Link from "next/link";
import React from "react";
import { FaTruck } from "react-icons/fa";

export default function JustLanded({ products = [] }) {
  const featured = products[0];
  const centerProducts = products.slice(1, 3);

  return (
    <section>
      {/* Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <p className="text-[11px] tracking-[1.8px] uppercase text-[#8b5e3c] mb-1">
            New Arrivals
          </p>
          <h2 className="text-2xl md:text-3xl font-normal text-[#1e1e1e]">
            Just Landed
          </h2>
        </div>

        <Link
          href="/store?sort=newest"
          className="text-[13px] text-[#8b5e3c] border-b border-[#c6a27e] pb-px hover:opacity-80"
        >
          View all
        </Link>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr_1fr] gap-5 items-stretch">
        {/* LEFT FEATURE CARD */}
        <div className="bg-[#2c2016] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div>
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#c6a27e] mb-2 block">
              Featured Arrival
            </span>

            <h3 className="text-[22px] text-white leading-tight mb-2">
              {featured?.name || "Scandinavian Dining Set"}
            </h3>

            <p className="text-[12px] text-white/60 mb-4 line-clamp-2">
              {featured?.shortDescription ||
                "Ash wood + linen chairs. Handcrafted comfort for everyday dining."}
            </p>

            <div className="text-[20px] text-[#d6bfa7] font-medium mb-4">
              ₹{Number(featured?.salePrice || 124000).toLocaleString("en-IN")}
            </div>

            <Link
              href={
                featured?._id
                  ? `/store/product_deatils/${featured._id}`
                  : "/store"
              }
              className="inline-block bg-[#8b5e3c] hover:bg-[#6f4a2e] transition text-white px-5 py-2.5 rounded-md text-[11px] uppercase tracking-[0.06em]"
            >
              View in Store
            </Link>
          </div>

          <div className="w-full h-[220px] rounded-xl overflow-hidden bg-[#1a1208]">
            <img
              src={
                featured?.thumbnail ||
                "https://images.unsplash.com/photo-1519643381401-22c77e60520e?auto=format&fit=crop&w=900&q=80"
              }
              alt={featured?.name || "Featured piece"}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* CENTER COLUMN */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
          {centerProducts.length > 0 ? (
            centerProducts.map((product) => (
              <Link
                key={product._id}
                href={`/store/product_deatils/${product._id}`}
                className="rounded-xl overflow-hidden border border-[#e8e0d5] bg-white hover:shadow-md transition flex flex-col"
              >
                <div className="h-[130px] sm:h-[155px] overflow-hidden bg-[#F0EBE3]">
                  <img
                    src={product.thumbnail}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="p-3 sm:p-4 flex flex-col justify-between flex-1">
                  <div>
                    <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.14em] text-[#6b7280] mb-1">
                      {product.categoryId?.name || "Furniture"}
                    </p>
                    <h4 className="text-[12px] sm:text-[13px] font-medium text-[#1e1e1e] line-clamp-1 mb-2">
                      {product.name}
                    </h4>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="hidden sm:flex items-center gap-0.5 text-[#c6a27e] text-xs">
                      {"★★★★★"}
                    </div>
                    <div className="text-[12px] sm:text-[14px] font-semibold text-[#1e1e1e]">
                      ₹{Number(product.salePrice).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-2 lg:col-span-1 rounded-xl border border-[#e8e0d5] bg-white p-6 flex flex-col justify-center items-center text-center">
              <p className="text-sm font-medium text-[#1e1e1e]">Fresh Designs</p>
              <p className="text-xs text-[#6b7280] mt-1 mb-4">
                Explore our newest handcrafted pieces in the store.
              </p>
              <Link
                href="/store"
                className="bg-[#8b5e3c] text-white px-4 py-2 rounded-md text-xs"
              >
                Browse Store
              </Link>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN */}
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
          <div className="bg-[#f5ede4] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#8b5e3c] mb-2">
                Offer
              </p>
              <h4 className="text-[15px] font-medium text-[#1e1e1e] mb-1">
                First order 15% off
              </h4>
              <p className="text-[12px] text-[#6b7280] mb-4">
                Use code NESTRO15 at checkout on your first home upgrade.
              </p>
            </div>
            <div>
              <Link
                href="/store"
                className="inline-block bg-[#8b5e3c] text-white px-4 py-2 rounded-md text-[11px] hover:opacity-90 transition"
              >
                Shop Now
              </Link>
            </div>
          </div>

          <div className="bg-white border border-[#e8e0d5] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#6b7280] mb-2">
                Free Delivery
              </p>
              <h4 className="text-[15px] font-medium text-[#1e1e1e] mb-1">
                On orders above ₹50,000
              </h4>
              <p className="text-[12px] text-[#6b7280] mb-3">
                White glove service. Assembly included at your doorstep.
              </p>
            </div>
            <div className="text-[#8b5e3c]">
              <FaTruck size={20} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
