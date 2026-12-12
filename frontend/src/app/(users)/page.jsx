import BestSellersSlider from '@/component/website/home/BestSellersSlider'
import CategorySlider from '@/component/website/home/CategorySlider'
import Craft from '@/component/website/home/Craft'
import Hero from '@/component/website/home/Hero'
import JustLanded from '@/component/website/home/JustLanded'
import ShopByRoom from '@/component/website/home/ShopByRoom'
import Testimonials from '@/component/website/home/Testimonials'
import USPStrip from '@/component/website/home/USPStrip'
import NewSelleter from '@/component/website/ui/NewSelleter'
import { fecthcategory, fetchProduct, fectroomApi } from '@/utils/api'
import React from 'react'

export const dynamic = "force-dynamic";

export default async function Homepage() {

  const [categoryRes, productRes, roomRes] = await Promise.all([
    fecthcategory(),
    fetchProduct({ status: true }),
    fectroomApi(),
  ]);

  const categories = (categoryRes?.data || []).filter((c) => c.status !== false);
  const allProducts = productRes?.products || [];
  const rooms = roomRes?.data || [];

  const bestSellerProducts = allProducts.filter((p) => p.bestSeller);
  const bestSellers = (bestSellerProducts.length > 0 ? bestSellerProducts : allProducts).slice(0, 8);

  const newArrivalProducts = allProducts.filter((p) => p.newArrival);
  const justLandedList = newArrivalProducts.length > 0 ? newArrivalProducts : allProducts;

  return (
    <div className='w-[96%] max-w-7xl mx-auto pt-5 pb-16 space-y-12 sm:space-y-14'>
      <Hero />

      {/* Categories Swiper */}
      <CategorySlider categories={categories} />

      {/* Best Sellers Swiper */}
      <BestSellersSlider products={bestSellers} />

      {/* Just Landed */}
      <JustLanded products={justLandedList} />

      {/* Shop by Room */}
      <ShopByRoom rooms={rooms} />

      {/* Craft */}
      <Craft />

      {/* USPs */}
      <USPStrip />

      {/* Testimonials */}
      <Testimonials />

      {/* Newsletter */}
      <NewSelleter />
    </div>
  )
}
