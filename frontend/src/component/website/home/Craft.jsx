import React from 'react'

export default function Craft() {
    return (
        <div className='py-10 sm:py-12 lg:py-[44px] px-5 sm:px-10 lg:px-[52px] rounded-2xl bg-[#2c2016] text-white'>

            <div className='flex flex-col lg:flex-row gap-10 lg:gap-0 lg:justify-between lg:items-center'>

                {/* Left Side Content */}
                <div className='w-full lg:max-w-[55%]'>

                    <div className='text-[#c6a27e] text-[10px] tracking-[2px] uppercase'>
                        Our Craft
                    </div>

                    <div className='text-[22px] sm:text-[24px] lg:text-[26px] leading-7 sm:leading-8 mt-2 mb-4 lg:mb-5'>
                        Built by artisans who <br />
                        <span className='text-[#d6bfa7] italic'>
                            still use their hands
                        </span>
                    </div>

                    <p className='text-[12px] sm:text-[13px] text-[rgba(255,255,255,0.55)] leading-6 max-w-[600px]'>
                        Every Nestro piece passes through a small workshop in Jodhpur before it reaches your home — solid joinery, hand-finished grains, and fabrics tested for years of daily life, not just a showroom photo.
                    </p>

                    {/* Stats */}
                    <div className='flex flex-wrap gap-6 sm:gap-10 mt-8'>

                        <div className='text-[18px] sm:text-[20px] lg:text-[22px] text-[#d6bfa7] font-semibold leading-5'>
                            12,000+ <br />
                            <span className='text-[10px] text-[rgba(255,255,255,0.4)] uppercase font-normal tracking-[1.6px]'>
                                Homes furnished
                            </span>
                        </div>

                        <div className='text-[18px] sm:text-[20px] lg:text-[22px] text-[#d6bfa7] font-semibold leading-5'>
                            18 yrs <br />
                            <span className='text-[10px] text-[rgba(255,255,255,0.4)] uppercase font-normal tracking-[1.6px]'>
                                Of craftsmanship
                            </span>
                        </div>

                        <div className='text-[18px] sm:text-[20px] lg:text-[22px] text-[#d6bfa7] font-semibold leading-5'>
                            4.8/5 <br />
                            <span className='text-[10px] text-[rgba(255,255,255,0.4)] uppercase font-normal tracking-[1.6px]'>
                                Average rating
                            </span>
                        </div>

                    </div>
                </div>

                {/* Right Side Image */}
                <div className='w-full lg:max-w-[40%] h-[220px] sm:h-[280px] lg:h-[260px] overflow-hidden rounded-xl'>
                    <img
                        src="https://images.unsplash.com/photo-1593071045469-a45708d54b3d?auto=format&fit=crop&w=800&q=80"
                        data-fallback="/banner-fallback.svg"
                        alt="Craftsmanship"
                        className='w-full h-full object-cover'
                    />
                </div>

            </div>
        </div>
    )
}