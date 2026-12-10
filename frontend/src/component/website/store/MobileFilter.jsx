"use client";

import { useState } from "react";


export default function MobileFilter({ children }) {

    const [open, setOpen] = useState(false);


    return (
        <>

            {/* Mobile Filter Button */}
            <button
                onClick={() => setOpen(true)}
                className="
                lg:hidden
                fixed
                bottom-5
                right-5
                z-30
                bg-[#8B5E3C]
                text-white
                px-6
                py-3
                rounded-full
                shadow-lg
                font-inter
                "
            >
                Filter
            </button>



            {/* Overlay */}
            {
                open &&
                <div
                    onClick={() => setOpen(false)}
                    className="
                    fixed
                    inset-0
                    bg-black/40
                    z-40
                    lg:hidden
                    "
                />
            }



            {/* Mobile Drawer */}
            <div
                className={`
                fixed
                top-0
                left-0
                h-screen
                w-[85%]
                max-w-[350px]
                bg-white
                z-50
                transition-transform
                duration-300
                lg:hidden
                
                ${open ? "translate-x-0" : "-translate-x-full"}
                `}
            >

                <div className="
                    flex
                    justify-between
                    items-center
                    px-5
                    py-4
                    border-b
                ">
                    <p className="font-semibold">
                        Filters
                    </p>


                    <button
                        onClick={() => setOpen(false)}
                        className="text-xl"
                    >
                        ✕
                    </button>

                </div>


                <div className="
                    h-[calc(100vh-60px)]
                    overflow-y-auto
                ">
                    {children}
                </div>


            </div>



            {/* Desktop Sidebar */}
            <div className="hidden lg:block">
                {children}
            </div>

        </>
    )
}