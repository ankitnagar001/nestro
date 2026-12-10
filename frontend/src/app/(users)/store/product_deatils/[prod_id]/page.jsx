"use client";

import { addTocart, setCart } from "@/redux/features/cartSlice";
import { fecthproductById, fetchProduct } from "@/utils/api";
import client from "@/utils/helper";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { use, useEffect, useState } from "react";
import {
  FaArrowLeft,
  FaChevronLeft,
  FaChevronRight,
  FaMoneyBillWave,
  FaShoppingBag,
  FaTruck,
  FaUndoAlt,
} from "react-icons/fa";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import ProductReviews from "@/component/website/store/ProductReviews";

export default function ProductDetailsPage({ params }) {
  const { prod_id } = use(params);
  const router = useRouter();
  const dispatch = useDispatch();

  const [prod, setProd] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [moreProducts, setMoreProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [qty, setQty] = useState(1);

  const [pincode, setPincode] = useState("302012");
  const [deliveryMsg, setDeliveryMsg] = useState("Delivery in 4–6 business days");

  useEffect(() => {
    const loadProductAndRelated = async () => {
      try {
        setLoading(true);
        const { product, success } = await fecthproductById(prod_id);
        if (success && product) {
          setProd(product);
          setActiveIndex(0);

          const [catRes, roomRes, allRes] = await Promise.all([
            product.categoryId?.slug
              ? fetchProduct({ category: product.categoryId.slug, status: true, limit: 12 })
              : Promise.resolve({ products: [] }),
            product.roomId?.slug
              ? fetchProduct({ room: product.roomId.slug, status: true, limit: 12 })
              : Promise.resolve({ products: [] }),
            fetchProduct({ status: true, limit: 12 }),
          ]);

          const allOther = (allRes?.products || []).filter((p) => p._id !== product._id);

          const similarList = (catRes?.products || []).filter((p) => p._id !== product._id);
          for (const item of allOther) {
            if (similarList.length >= 8) break;
            if (!similarList.some((x) => x._id === item._id)) {
              similarList.push(item);
            }
          }
          setSimilarProducts(similarList);

          const roomList = (roomRes?.products || []).filter((p) => p._id !== product._id);
          const gridList = [...roomList];
          for (const item of allOther) {
            if (gridList.length >= 4) break;
            if (!gridList.some((x) => x._id === item._id)) {
              gridList.push(item);
            }
          }
          setMoreProducts(gridList.slice(0, 4));
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    loadProductAndRelated();
  }, [prod_id]);

  const gallery = prod
    ? [prod.thumbnail, ...(prod.images || [])].filter(Boolean)
    : [];
  const activeImage = gallery[activeIndex] || gallery[0] || "";

  const addItemToCart = async (item, itemQty = 1, redirectCheckout = false) => {
    if (!item?._id) return;
    if (item.stock === false) {
      toast.error("This product is currently out of stock");
      return;
    }

    const user = localStorage.getItem("user");
    if (user) {
      try {
        const res = await client.post("/cart/add", {
          userId: user,
          pid: item._id,
          qty: itemQty,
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
        toast.error("Could not add item to cart");
        return;
      }
    } else {
      dispatch(
        addTocart({
          id: item._id,
          name: item.name,
          salePrice: item.salePrice,
          originalPrice: item.originalPrice,
          thumbnail: item.thumbnail,
          qty: itemQty,
        })
      );
    }

    toast.success("Added to bag");
    if (redirectCheckout) {
      router.push("/checkout");
    }
  };

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      toast.error("Enter a valid 6-digit pincode");
      return;
    }
    setDeliveryMsg(`Delivery available to ${pincode.trim()} • Est. 4–6 days`);
    toast.success("Delivery available at your pincode");
  };

  if (loading) {
    return (
      <div className="bg-[#FAF7F4] min-h-screen">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-10 animate-pulse">
          <div className="flex justify-between items-center">
            <div className="h-4 w-48 sm:w-64 bg-[#e8e0d5] rounded" />
            <div className="h-4 w-12 bg-[#e8e0d5] rounded" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
            <div className="lg:col-span-6 space-y-3">
              <div className="h-[320px] sm:h-[440px] lg:h-[500px] bg-[#e8e0d5]/70 rounded-xl" />
              <div className="flex gap-2.5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="w-16 h-16 sm:w-20 sm:h-20 bg-[#e8e0d5]/70 rounded-lg" />
                ))}
              </div>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-white rounded-xl border border-[#e8e0d5] p-5 space-y-4">
                <div className="h-4 w-28 bg-[#e8e0d5] rounded" />
                <div className="h-7 w-3/4 bg-[#e8e0d5] rounded" />
                <div className="h-7 w-1/2 bg-[#e8e0d5] rounded" />
                <div className="grid grid-cols-2 gap-3 pt-4">
                  <div className="h-11 bg-[#e8e0d5]/70 rounded-lg" />
                  <div className="h-11 bg-[#e8e0d5]/70 rounded-lg" />
                </div>
              </div>
              <div className="bg-white rounded-xl border border-[#e8e0d5] p-5 space-y-3">
                <div className="h-4 w-36 bg-[#e8e0d5] rounded" />
                <div className="h-10 w-full bg-[#e8e0d5]/60 rounded-lg" />
                <div className="h-4 w-5/6 bg-[#e8e0d5]/60 rounded" />
                <div className="h-4 w-2/3 bg-[#e8e0d5]/60 rounded" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={`bg-white border border-[#e8e0d5] rounded-xl overflow-hidden ${i === 2 ? "hidden sm:block" : ""} ${i === 3 ? "hidden lg:block" : ""}`}>
                <div className="h-40 sm:h-52 bg-[#e8e0d5]/70" />
                <div className="p-3 space-y-2">
                  <div className="h-3 w-16 bg-[#e8e0d5] rounded" />
                  <div className="h-4 w-3/4 bg-[#e8e0d5] rounded" />
                  <div className="h-8 w-full bg-[#e8e0d5]/60 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!prod) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
        <p className="text-lg font-medium text-gray-700">Product not found</p>
        <Link href="/store" className="bg-[#8b5e3c] text-white px-5 py-2.5 rounded-lg text-sm">
          Back to Store
        </Link>
      </div>
    );
  }

  const discountPct =
    prod.discount ||
    (prod.originalPrice > prod.salePrice
      ? Math.round(((prod.originalPrice - prod.salePrice) / prod.originalPrice) * 100)
      : 0);

  return (
    <div className="bg-[#FAF7F4] min-h-screen font-inter">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-7 space-y-10">
        {/* Top Navigation */}
        <div className="flex items-center justify-between gap-2">
          <nav className="flex items-center gap-1.5 text-xs text-gray-500 overflow-hidden">
            <Link href="/" className="hover:text-[#8b5e3c] shrink-0">Home</Link>
            <span>/</span>
            <Link href="/store" className="hover:text-[#8b5e3c] shrink-0">Store</Link>
            {prod.categoryId?.name && (
              <>
                <span>/</span>
                <Link
                  href={`/store?category=${prod.categoryId.slug}`}
                  className="hover:text-[#8b5e3c] truncate max-w-[110px] sm:max-w-none"
                >
                  {prod.categoryId.name}
                </Link>
              </>
            )}
            <span className="hidden sm:inline">/</span>
            <span className="hidden sm:inline text-gray-800 font-medium truncate">
              {prod.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8b5e3c] hover:underline shrink-0 cursor-pointer"
          >
            <FaArrowLeft size={10} /> Back
          </button>
        </div>

        {/* Main 2-Column Product Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-6 w-full min-w-0">
            <div className="relative h-[320px] sm:h-[440px] lg:h-[500px] w-full rounded-xl overflow-hidden bg-white border border-[#e8e0d5]">
              <img
                src={
                  activeImage ||
                  "https://images.unsplash.com/photo-1758448511322-8bfc73daf606?auto=format&fit=crop&w=800&q=80"
                }
                alt={prod.name}
                className="w-full h-full object-cover"
              />

              {/* Rating Pill bottom-left */}
              <div className="absolute bottom-3 left-3 bg-white/95 px-2.5 py-1 rounded text-xs font-semibold text-gray-900 shadow-sm flex items-center gap-1">
                <span>4.8</span>
                <span className="text-emerald-600">★</span>
                <span className="text-gray-400 font-normal">| 124</span>
              </div>

              {gallery.length > 1 && (
                <>
                  <span className="absolute bottom-3 right-3 bg-black/60 text-white text-[11px] px-2.5 py-0.5 rounded-full">
                    {activeIndex + 1} / {gallery.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-gray-800 flex items-center justify-center shadow cursor-pointer"
                    aria-label="Previous image"
                  >
                    <FaChevronLeft size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % gallery.length)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-gray-800 flex items-center justify-center shadow cursor-pointer"
                    aria-label="Next image"
                  >
                    <FaChevronRight size={11} />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <Swiper
                modules={[FreeMode]}
                freeMode={true}
                spaceBetween={10}
                slidesPerView="auto"
                className="mt-3 w-full"
              >
                {gallery.map((imgUrl, idx) => (
                  <SwiperSlide key={idx} className="!w-16 sm:!w-20">
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 cursor-pointer transition bg-white block ${
                        activeIndex === idx
                          ? "border-[#8b5e3c]"
                          : "border-[#e8e0d5] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`${prod.name} ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </div>

          {/* Right: Details + Actions + Delivery & Product Details */}
          <div className="lg:col-span-6 space-y-4">
            {/* Title & Price Block */}
            <div className="bg-white rounded-xl border border-[#e8e0d5] p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#8b5e3c]">
                  {prod.categoryId?.name || "Nestro Collection"}
                </span>
                <span
                  className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                    prod.stock !== false
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {prod.stock !== false ? "In Stock" : "Out of Stock"}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 mt-1.5">
                {prod.name}
              </h1>

              {prod.shortDescription && (
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                  {prod.shortDescription}
                </p>
              )}

              <div className="flex items-baseline flex-wrap gap-2.5 mt-4">
                <span className="text-2xl font-bold text-gray-900">
                  ₹{Number(prod.salePrice).toLocaleString("en-IN")}
                </span>
                {prod.originalPrice > prod.salePrice && (
                  <span className="text-sm text-gray-400 line-through">
                    MRP ₹{Number(prod.originalPrice).toLocaleString("en-IN")}
                  </span>
                )}
                {discountPct > 0 && (
                  <span className="text-sm font-semibold text-[#8b5e3c]">
                    ({discountPct}% OFF)
                  </span>
                )}
              </div>
              <p className="text-[11px] text-emerald-700 font-medium mt-1">
                inclusive of all taxes
              </p>

              {/* Quantity + CTA */}
              <div className="mt-5 pt-4 border-t border-gray-100 space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                    Quantity
                  </span>
                  <div className="inline-flex items-center border border-gray-300 rounded-md overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="px-3.5 py-1.5 text-sm hover:bg-gray-100 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 text-sm font-semibold">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(5, q + 1))}
                      className="px-3.5 py-1.5 text-sm hover:bg-gray-100 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={prod.stock === false}
                    onClick={() => addItemToCart(prod, qty, false)}
                    className="py-3 rounded-lg bg-[#8b5e3c] hover:bg-[#734b2e] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
                  >
                    <FaShoppingBag size={13} /> ADD TO BAG
                  </button>

                  <button
                    type="button"
                    disabled={prod.stock === false}
                    onClick={() => addItemToCart(prod, qty, true)}
                    className="py-3 rounded-lg border border-gray-300 bg-white hover:bg-[#2c2016] hover:text-white hover:border-[#2c2016] text-gray-900 text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-50"
                  >
                    BUY NOW
                  </button>
                </div>
              </div>
            </div>

            {/* Delivery & Services Card (Myntra-style clean layout) */}
            <div className="bg-white rounded-xl border border-[#e8e0d5] p-4 sm:p-5">
              <h2 className="text-sm font-bold text-gray-900 mb-3">
                Delivery &amp; Services
              </h2>

              <form
                onSubmit={handlePincodeCheck}
                className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2 mb-4"
              >
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter pincode"
                  className="text-sm font-medium text-gray-900 outline-none w-full bg-transparent"
                />
                <button
                  type="submit"
                  className="text-xs font-semibold text-[#8b5e3c] hover:underline cursor-pointer shrink-0 ml-2"
                >
                  Change
                </button>
              </form>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <FaTruck className="text-gray-700 mt-0.5 shrink-0" size={16} />
                  <div>
                    <p className="font-semibold text-gray-900 text-xs sm:text-sm">
                      {deliveryMsg}
                    </p>
                    <p className="text-xs text-gray-500">
                      Free delivery on orders above ₹50,000
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaMoneyBillWave className="text-gray-700 mt-0.5 shrink-0" size={16} />
                  <div>
                    <p className="font-semibold text-gray-900 text-xs sm:text-sm">
                      Pay on Delivery is available
                    </p>
                    <p className="text-xs text-gray-500">
                      Cash or UPI available at doorstep
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaUndoAlt className="text-gray-700 mt-0.5 shrink-0" size={15} />
                  <div>
                    <p className="font-semibold text-gray-900 text-xs sm:text-sm">
                      Hassle free 30 days Return &amp; Exchange
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Product Details Card */}
            <div className="bg-white rounded-xl border border-[#e8e0d5] p-4 sm:p-5 space-y-4">
              <h2 className="text-sm font-bold text-gray-900">Product Details</h2>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {prod.description ||
                  prod.shortDescription ||
                  "Crafted with solid joinery and durable upholstery for everyday modern living."}
              </p>

              <div className="grid grid-cols-2 gap-x-6 gap-y-3 pt-3 border-t border-gray-100 text-xs sm:text-sm">
                {prod.material && (
                  <div>
                    <p className="text-[11px] text-gray-400">Material</p>
                    <p className="font-medium text-gray-800">{prod.material}</p>
                  </div>
                )}
                {prod.color && (
                  <div>
                    <p className="text-[11px] text-gray-400">Color / Finish</p>
                    <p className="font-medium text-gray-800">{prod.color}</p>
                  </div>
                )}
                {prod.weight && (
                  <div>
                    <p className="text-[11px] text-gray-400">Weight</p>
                    <p className="font-medium text-gray-800">{prod.weight} kg</p>
                  </div>
                )}
                {prod.roomId?.name && (
                  <div>
                    <p className="text-[11px] text-gray-400">Room Type</p>
                    <p className="font-medium text-gray-800">{prod.roomId.name}</p>
                  </div>
                )}
                {(prod.dimension?.width || prod.dimension?.height || prod.dimension?.depth) && (
                  <div className="col-span-2">
                    <p className="text-[11px] text-gray-400">Dimensions (W × H × D)</p>
                    <p className="font-medium text-gray-800">
                      {prod.dimension.width || "-"} × {prod.dimension.height || "-"} ×{" "}
                      {prod.dimension.depth || "-"} cm
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Similar Products Horizontal Carousel (2.2 cards peeking on phone, 4 on desktop) */}
        {similarProducts.length > 0 && (
          <section className="pt-2">
            <div className="flex justify-between items-end mb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  Similar Products
                </h2>
                <p className="text-xs text-[#8b5e3c] font-medium">
                  Don&apos;t miss out on these in-demand pieces
                </p>
              </div>
              <Link
                href={
                  prod.categoryId?.slug
                    ? `/store?category=${prod.categoryId.slug}`
                    : "/store"
                }
                className="text-xs font-semibold text-[#8b5e3c] hover:underline"
              >
                View All →
              </Link>
            </div>

            <Swiper
              modules={[FreeMode]}
              freeMode={true}
              spaceBetween={12}
              slidesPerView={2.15}
              breakpoints={{
                640: { slidesPerView: 3.15, spaceBetween: 16 },
                1024: { slidesPerView: 4, spaceBetween: 20 },
              }}
              className="w-full"
            >
              {similarProducts.map((item) => (
                <SwiperSlide key={item._id} className="h-auto">
                  <SimilarProductCard item={item} onAdd={() => addItemToCart(item, 1)} />
                </SwiperSlide>
              ))}
            </Swiper>
          </section>
        )}

        {/* Reviews & Ratings Section */}
        <ProductReviews productId={prod._id} productName={prod.name} />

        {/* 4-Product Grid Section (Never single lonely product!) */}
        {moreProducts.length > 0 && (
          <section className="pt-2 pb-4">
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="uppercase text-[10px] tracking-[1.5px] text-[#8b5e3c]">
                  Complete Your Space
                </p>
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  {prod.roomId?.name ? `Curated for ${prod.roomId.name}` : "More Furniture Picks"}
                </h2>
              </div>
              <Link
                href={prod.roomId?.slug ? `/store?room=${prod.roomId.slug}` : "/store"}
                className="text-xs font-semibold text-[#8b5e3c] hover:underline"
              >
                Explore Store →
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
              {moreProducts.map((item) => (
                <SimilarProductCard
                  key={item._id}
                  item={item}
                  onAdd={() => addItemToCart(item, 1)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function SimilarProductCard({ item, onAdd }) {
  const disc =
    item.discount ||
    (item.originalPrice > item.salePrice
      ? Math.round(((item.originalPrice - item.salePrice) / item.originalPrice) * 100)
      : 0);

  return (
    <div className="bg-white rounded-xl border border-[#e8e0d5] overflow-hidden flex flex-col h-full hover:shadow-md transition">
      <Link
        href={`/store/product_deatils/${item._id}`}
        className="relative block h-40 sm:h-52 bg-[#F0EBE3] overflow-hidden"
      >
        <img
          src={
            item.thumbnail ||
            "https://images.unsplash.com/photo-1758448511322-8bfc73daf606?auto=format&fit=crop&w=500&q=80"
          }
          alt={item.name}
          className="w-full h-full object-cover hover:scale-105 transition duration-300"
        />
        <span className="absolute bottom-2 left-2 bg-white/95 px-1.5 py-0.5 rounded text-[10px] font-semibold text-gray-800 shadow-sm">
          4.8 <span className="text-emerald-600">★</span>
        </span>
      </Link>

      <div className="p-2.5 sm:p-3 flex flex-col flex-1 justify-between gap-2">
        <Link href={`/store/product_deatils/${item._id}`}>
          <p className="text-[11px] font-bold text-gray-900 uppercase truncate">
            {item.categoryId?.name || "Nestro"}
          </p>
          <p className="text-xs text-gray-600 line-clamp-1 mt-0.5">{item.name}</p>
          <div className="flex items-center flex-wrap gap-1.5 mt-1">
            {item.originalPrice > item.salePrice && (
              <span className="text-[11px] text-gray-400 line-through">
                ₹{Number(item.originalPrice).toLocaleString("en-IN")}
              </span>
            )}
            <span className="text-xs sm:text-sm font-bold text-gray-900">
              ₹{Number(item.salePrice).toLocaleString("en-IN")}
            </span>
            {disc > 0 && (
              <span className="text-[10px] font-semibold text-[#8b5e3c]">
                {disc}% OFF
              </span>
            )}
          </div>
        </Link>

        <button
          type="button"
          onClick={onAdd}
          disabled={item.stock === false}
          className="w-full py-1.5 sm:py-2 rounded-lg border border-[#8b5e3c] text-[#8b5e3c] hover:bg-[#8b5e3c] hover:text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
        >
          {item.stock === false ? "Out of Stock" : "Add to Bag"}
        </button>
      </div>
    </div>
  );
}
