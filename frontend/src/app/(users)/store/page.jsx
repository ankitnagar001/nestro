import Card from '@/component/website/store/Card'
import Sort from '@/component/website/store/Sort'
import StoreHero from '@/component/website/store/Storehero'
import Sidebar from "@/component/website/store/Sidebar"
import React, { Suspense } from 'react'
import Offer from '@/component/website/store/Offer'
import Pagination from '@/component/website/store/Pagination'
import { fetchProduct } from '@/utils/api'
import Link from 'next/link'

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }) {
  const params = await searchParams;
  const category = params?.category || "";
  const room = params?.room || "";
  const min = params?.min || "";
  const max = params?.max || "";
  const stock = params?.stock || "";
  const sort = params?.sort || "newest";
  const search = params?.search || "";
  const page = params?.page || 1;

  const product = await fetchProduct({
    category,
    room,
    min,
    max,
    stock,
    sort,
    search,
    page,
    limit: 9,
    status: true,
  });

  const items = product?.products || [];

  return (
    <div className="w-[95%] max-w-7xl mx-auto my-6">

      {/* Banner */}
      <StoreHero />

      {/* Main Content */}
      <div id="store-products" className="flex flex-col lg:flex-row gap-6 mt-6 lg:mt-10">

        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <Suspense fallback={<div className="bg-white p-6 rounded-xl border border-[#e8e0d5]">Loading filters...</div>}>
            <Sidebar />
          </Suspense>
        </div>

        {/* Right Section */}
        <div className="flex-1 min-w-0">

          {/* Sort */}
          <Suspense fallback={null}>
            <Sort total={product?.total || items.length} />
          </Suspense>

          {/* Store Cards */}
          {items.length === 0 ? (
            <div className="mt-6 bg-white border border-[#e8e0d5] rounded-2xl p-12 text-center">
              <p className="text-lg font-semibold text-[#1e1e1e]">No products found</p>
              <p className="text-sm text-gray-500 mt-1 mb-5">
                Try adjusting your filters or search criteria.
              </p>
              <Link
                href="/store"
                className="inline-block bg-[#8b5e3c] text-white px-6 py-2.5 rounded-lg text-sm hover:opacity-90 transition"
              >
                Clear All Filters
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
              {items.map((item) => (
                <Card
                  key={item._id}
                  name={item.name}
                  category={item.categoryId?.name}
                  img={item.thumbnail}
                  price={item.salePrice}
                  originalPrice={item.originalPrice}
                  discount={item.discount}
                  id={item._id}
                  product={item}
                />
              ))}
            </div>
          )}

          {/* Offer */}
          <div className="mt-8">
            <Offer />
          </div>

          {/* Pagination */}
          <div className="mt-8 flex justify-center">
            <Suspense fallback={null}>
              <Pagination pages={product?.pages || 1} />
            </Suspense>
          </div>

        </div>

      </div>

    </div>
  );
}