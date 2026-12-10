import Link from 'next/link'
import React from 'react'
import { FaArrowRightLong } from 'react-icons/fa6'

export default function Offer() {
    return (
        <div className='p-6 rounded-xl flex flex-col sm:flex-row gap-4 sm:items-center justify-between font-inter bg-[#2c2016]'>
            <div>
                <p className='text-[#d6bfa7] text-[12px]'>Limited Time Offer</p>
                <p className='text-[#FAF7F4]'>Free White Glove Delivery on orders above ₹50,000</p>
            </div>
            <Link href="/store?sort=featured" className='bg-[#8b5e3c] tracking-[1px] text-[12px] text-[#FAF7F4] py-2 px-4 flex items-center justify-center gap-2 rounded-sm hover:opacity-90 transition'>
                Shop Now <FaArrowRightLong />
            </Link>
        </div>
    )
}
