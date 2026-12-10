'use client'

import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'
import { CiSearch, CiUser } from "react-icons/ci";
import { FaShoppingCart } from "react-icons/fa";
import { usePathname, useRouter } from 'next/navigation';
import { IoReorderThreeOutline, IoClose, IoArrowForward, IoTrendingUpOutline } from "react-icons/io5";
import { useDispatch, useSelector } from 'react-redux';
import { emptyCart, lsToCart } from '@/redux/features/cartSlice';
import client from '@/utils/helper';
import { fetchProduct } from '@/utils/api';
import { toast } from 'sonner';

const POPULAR_SEARCHES = [
    "Sofa",
    "Armchair",
    "Lounge Chair",
    "Coffee Table",
    "Dining",
    "3 Seater",
];

export default function Header({ user }) {

    const router = useRouter()
    const dispatcher = useDispatch()
    const data = useSelector((store) => store.cart?.items) || []
    const path = usePathname();
    const [open, setOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResult, setSearchResult] = useState({ query: "", items: [] });
    const searchInputRef = useRef(null);

    useEffect(() => {
        dispatcher(lsToCart())
    }, [dispatcher])

    useEffect(() => {
        if (open) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    useEffect(() => {
        const onKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setSearchOpen((prev) => !prev);
            } else if (e.key === "Escape") {
                setSearchOpen(false);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    useEffect(() => {
        if (searchOpen) {
            setTimeout(() => searchInputRef.current?.focus(), 40);
        }
    }, [searchOpen]);

    useEffect(() => {
        const trimmed = searchQuery.trim();
        if (!searchOpen || trimmed.length < 2) return;

        let cancelled = false;
        const timer = setTimeout(async () => {
            const res = await fetchProduct({ search: trimmed, limit: 5, status: true });
            if (!cancelled) {
                setSearchResult({ query: trimmed, items: res?.products || [] });
            }
        }, 240);

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [searchQuery, searchOpen]);

    const trimmedQuery = searchQuery.trim();
    const searching = searchOpen && trimmedQuery.length >= 2 && searchResult.query !== trimmedQuery;
    const suggestions = trimmedQuery.length >= 2 && searchResult.query === trimmedQuery ? searchResult.items : [];

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/store?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchOpen(false);
            setOpen(false);
        } else {
            router.push("/store");
            setSearchOpen(false);
            setOpen(false);
        }
    };

    const handleQuickSearch = (term) => {
        setSearchQuery(term);
        router.push(`/store?search=${encodeURIComponent(term)}`);
        setSearchOpen(false);
        setOpen(false);
    };


    const item = [
        {
            name: "Home",
            path: "/"
        },
        {
            name: "Store",
            path: "/store"
        },
        {
            name: "About",
            path: "/about"
        },
        {
            name: "Contact",
            path: "/contact"
        },
        {
            name: "Checkout",
            path: "/checkout"
        },
    ]



    const LogoutHandler = async (e) => {
        e.preventDefault();

        try {
            const res = await client.post("/user/logout")
            if (res.data.success) {

                toast.success(res.data.message);
                router.refresh()

                localStorage.removeItem("cart"); /* ye jitne bhi cart hai unko remove kr rha hai  */
                localStorage.removeItem("user"); /* ye user ki id ko remove karega */
                dispatcher(emptyCart())
            }

        } catch (error) {
            toast.error(
                error?.response?.data?.message || "Something went wrong!"
            );
        }
    }

    const initials = (user?.name || "U")
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();


    return (
        <>
            <header className='w-full sticky top-0 z-50 font-inter'>
                {/* Desktop */}
                <div className='hidden md:block'>
                    <div className='bg-white h-15 shadow flex items-center justify-between px-8 lg:px-15'>
                        <Link href="/" className='uppercase text-black font-medium tracking-[3px]'>
                            Nestro.
                        </Link>

                        <nav>
                            <ul className='flex w-90 justify-between items-center text-[13px]'>
                                {item.map((navItem, index) => {
                                    const active = path === navItem.path;
                                    return (
                                        <li
                                            key={index}
                                            className={`text-[#6B7280] px-2 py-0.5 whitespace-nowrap hover:bg-[#F0EBE3] hover:text-[#8b5e3c] hover:rounded-md ${
                                                active ? "bg-[#F0EBE3] text-[#8b5e3c] rounded-md" : ""
                                            }`}
                                        >
                                            <Link href={navItem.path}>
                                                {navItem.name}
                                            </Link>
                                        </li>
                                    )
                                })}

                                {user !== null ? (
                                    <button
                                        onClick={LogoutHandler}
                                        className="text-[#6B7280] cursor-pointer px-2 py-0.5 whitespace-nowrap hover:bg-[#F0EBE3] hover:text-[#8b5e3c] hover:rounded-md"
                                    >
                                        Logout
                                    </button>
                                ) : (
                                    <li className="text-[#6B7280] px-2 py-0.5 whitespace-nowrap hover:bg-[#F0EBE3] hover:text-[#8b5e3c] hover:rounded-md">
                                        <Link href="/login">
                                            Sign In
                                        </Link>
                                    </li>
                                )}
                            </ul>
                        </nav>

                        <div className="flex items-center gap-2.5">
                            {/* Search Pill Trigger */}
                            <button
                                type="button"
                                onClick={() => setSearchOpen((prev) => !prev)}
                                aria-label="Search products"
                                aria-expanded={searchOpen}
                                className={`group flex items-center gap-2 h-9 px-3 rounded-full border text-xs transition-all cursor-pointer ${
                                    searchOpen
                                        ? "bg-[#2c2016] text-white border-[#2c2016] shadow-sm"
                                        : "bg-[#FAF7F4] text-[#5c5147] border-[#e8e0d5] hover:border-[#c6a27e] hover:bg-[#F5EFE8]"
                                }`}
                            >
                                <CiSearch size={17} className={searchOpen ? "text-[#e5d2bc]" : "text-[#8b5e3c]"} />
                                <span className="hidden lg:inline font-medium tracking-wide">Search</span>
                                <kbd
                                    className={`hidden xl:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-sans ${
                                        searchOpen
                                            ? "bg-white/15 text-white/90"
                                            : "bg-white text-[#8b7b6c] border border-[#e8e0d5]"
                                    }`}
                                >
                                    ⌘K
                                </kbd>
                            </button>

                            {/* Cart */}
                            <Link href="/cart">
                                <div className="relative w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#FAF7F4] cursor-pointer transition">
                                    <FaShoppingCart size={17} className="text-[#2c2016]" />
                                    <span className="absolute -top-0.5 -right-0.5 bg-[#8b5e3c] text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                                        {data.length || 0}
                                    </span>
                                </div>
                            </Link>

                            {/* User */}
                            <Link
                                href={user ? "/profile" : "/login"}
                                className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-[#FAF7F4] transition"
                            >
                                <CiUser size={20} />
                                {user?.name && (
                                    <span className="text-sm font-medium text-[#2c2016]">
                                        {user.name}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Mobile Top Bar */}
                <div className='flex md:hidden bg-white shadow-xs border-b border-[#efe7dd] w-full h-15 px-5 items-center justify-between'>
                    <Link href="/" className='uppercase text-[#2c2016] font-semibold tracking-[3px] text-sm'>
                        Nestro.
                    </Link>

                    <div className='flex items-center gap-3.5'>
                        <button
                            type="button"
                            onClick={() => setSearchOpen((prev) => !prev)}
                            aria-label="Search products"
                            className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                                searchOpen ? "bg-[#2c2016] text-white" : "text-[#2c2016] hover:bg-[#FAF7F4]"
                            }`}
                        >
                            <CiSearch size={20} />
                        </button>
                        <Link href="/cart" className='relative p-1' aria-label="Shopping Cart">
                            <FaShoppingCart size={18} className="text-[#2c2016]" />
                            <span className="absolute -top-1 -right-1.5 bg-[#8b5e3c] text-white text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                                {data.length || 0}
                            </span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setOpen(true)}
                            aria-label="Open menu"
                            className="p-1 text-[#2c2016] cursor-pointer"
                        >
                            <IoReorderThreeOutline className='text-[28px]' />
                        </button>
                    </div>
                </div>
            </header>

            {/* Luxury Spotlight Search Overlay */}
            {searchOpen && (
                <div
                    onClick={() => setSearchOpen(false)}
                    className="fixed inset-0 top-15 z-40 bg-[#1e150e]/35 backdrop-blur-[3px] px-4 pt-4 sm:pt-6 transition-opacity"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-2xl mx-auto bg-white/95 backdrop-blur-md border border-[#e6ddd2] rounded-2xl shadow-[0_24px_60px_rgba(30,21,14,0.18)] overflow-hidden"
                    >
                        {/* Unified Pill Search Bar */}
                        <form onSubmit={handleSearch} className="p-3 sm:p-4 border-b border-[#f0e9e0]">
                            <div className="flex items-center gap-2 bg-[#FAF7F4] border border-[#e4d9cb] focus-within:border-[#8b5e3c] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#8b5e3c]/10 rounded-full pl-4 pr-1.5 py-1.5 transition-all">
                                <CiSearch size={20} className="text-[#8b5e3c] shrink-0" />
                                <input
                                    ref={searchInputRef}
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search luxury sofas, lounge chairs, tables..."
                                    className="flex-1 min-w-0 bg-transparent text-sm text-[#2c2016] placeholder:text-[#9c8c7c] outline-none"
                                />

                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearchQuery("");
                                            searchInputRef.current?.focus();
                                        }}
                                        aria-label="Clear search"
                                        className="w-6 h-6 rounded-full bg-[#ebe3d8] hover:bg-[#ded3c3] text-[#5c5147] flex items-center justify-center shrink-0 transition cursor-pointer"
                                    >
                                        <IoClose size={14} />
                                    </button>
                                )}

                                <button
                                    type="submit"
                                    aria-label="Submit search"
                                    className="inline-flex items-center gap-1.5 bg-[#2c2016] hover:bg-[#8b5e3c] text-white px-4 py-2 rounded-full text-xs font-medium tracking-wide shrink-0 transition-colors cursor-pointer"
                                >
                                    <span className="hidden sm:inline">Explore</span>
                                    <IoArrowForward size={14} />
                                </button>
                            </div>
                        </form>

                        {/* Suggestions / Trending Body */}
                        <div className="px-4 sm:px-5 py-3.5 max-h-[60vh] overflow-y-auto">
                            {searchQuery.trim().length < 2 ? (
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[1.5px] font-semibold text-[#8b7b6c] mr-1">
                                            <IoTrendingUpOutline size={14} className="text-[#8b5e3c]" />
                                            Trending
                                        </span>
                                        {POPULAR_SEARCHES.map((term) => (
                                            <button
                                                key={term}
                                                type="button"
                                                onClick={() => handleQuickSearch(term)}
                                                className="px-3 py-1 rounded-full bg-[#FAF7F4] hover:bg-[#F0EBE3] border border-[#e8e0d5] hover:border-[#c6a27e] text-xs font-medium text-[#3d2e21] transition cursor-pointer"
                                            >
                                                {term}
                                            </button>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSearchOpen(false)}
                                        className="self-end sm:self-auto text-[11px] text-[#8b7b6c] hover:text-[#2c2016] font-medium cursor-pointer shrink-0"
                                    >
                                        Close (ESC)
                                    </button>
                                </div>
                            ) : searching ? (
                                <div className="py-4 text-center text-xs text-[#8b7b6c]">
                                    Finding crafted pieces matching &ldquo;{searchQuery.trim()}&rdquo;...
                                </div>
                            ) : suggestions.length > 0 ? (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[1.5px] font-semibold text-[#8b7b6c]">
                                        <span>Curated Matches</span>
                                        <button
                                            type="button"
                                            onClick={handleSearch}
                                            className="text-[#8b5e3c] hover:underline normal-case tracking-normal font-medium cursor-pointer"
                                        >
                                            View all results &rarr;
                                        </button>
                                    </div>
                                    <div className="divide-y divide-[#f2ece4]">
                                        {suggestions.map((prod) => (
                                            <Link
                                                key={prod._id}
                                                href={`/store/product_deatils/${prod._id}`}
                                                onClick={() => setSearchOpen(false)}
                                                className="flex items-center gap-3 py-2 px-2 -mx-2 rounded-xl hover:bg-[#FAF7F4] transition group"
                                            >
                                                <img
                                                    src={prod.thumbnail || "/product-fallback.svg"}
                                                    alt={prod.name}
                                                    className="w-11 h-11 rounded-lg object-cover bg-[#F0EBE3] border border-[#e8e0d5] shrink-0"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-[#2c2016] truncate group-hover:text-[#8b5e3c] transition-colors">
                                                        {prod.name}
                                                    </p>
                                                    <p className="text-[11px] text-[#8b7b6c] truncate">
                                                        {prod.category?.name || "Nestro Collection"}
                                                    </p>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <p className="text-xs font-semibold text-[#2c2016]">
                                                        ₹{Number(prod.finalPrice ?? prod.price ?? 0).toLocaleString("en-IN")}
                                                    </p>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6d5c4d]">
                                    <span>No instant match for &ldquo;{searchQuery.trim()}&rdquo;</span>
                                    <button
                                        type="button"
                                        onClick={handleSearch}
                                        className="text-[#8b5e3c] font-semibold hover:underline cursor-pointer"
                                    >
                                        Search full store &rarr;
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile Backdrop Overlay */}
            {open && (
                <div
                    onClick={() => setOpen(false)}
                    className='fixed inset-0 bg-black/50 backdrop-blur-[1px] z-[90] md:hidden transition-opacity'
                />
            )}

            {/* Mobile Full-Height Sidebar Drawer */}
            <aside
                aria-hidden={!open}
                className={`fixed inset-y-0 left-0 w-[82vw] max-w-[310px] h-[100dvh] bg-white shadow-2xl z-[100] md:hidden flex flex-col font-inter transform transition-transform duration-300 ease-out ${
                    open ? "translate-x-0" : "-translate-x-full pointer-events-none"
                }`}
            >
                {/* Drawer Header */}
                <div className='flex justify-between items-center px-5 h-15 border-b border-[#e8e0d5] shrink-0'>
                    <Link
                        href="/"
                        onClick={() => setOpen(false)}
                        className='uppercase text-[#2c2016] font-semibold tracking-[3px] text-sm'
                    >
                        Nestro.
                    </Link>

                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label="Close menu"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-[#5c5147] hover:bg-[#FAF7F4] cursor-pointer"
                    >
                        <IoClose className='text-[22px]' />
                    </button>
                </div>

                {/* Scrollable Nav Links */}
                <nav className='flex-1 overflow-y-auto px-4 py-3'>
                    <ul className='space-y-1'>
                        {item.map((navItem, index) => {
                            const active = path === navItem.path;
                            return (
                                <li key={index}>
                                    <Link
                                        href={navItem.path}
                                        onClick={() => setOpen(false)}
                                        className={`flex items-center justify-between w-full text-sm px-3.5 py-2.5 rounded-xl transition ${
                                            active
                                                ? "bg-[#F0EBE3] text-[#8b5e3c] font-semibold"
                                                : "text-[#4b4239] hover:bg-[#FAF7F4]"
                                        }`}
                                    >
                                        <span>{navItem.name}</span>
                                        {active && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#8b5e3c]" />
                                        )}
                                    </Link>
                                </li>
                            )
                        })}
                        {user && (
                            <li>
                                <Link
                                    href="/profile"
                                    onClick={() => setOpen(false)}
                                    className={`flex items-center justify-between w-full text-sm px-3.5 py-2.5 rounded-xl transition ${
                                        path === "/profile"
                                            ? "bg-[#F0EBE3] text-[#8b5e3c] font-semibold"
                                            : "text-[#4b4239] hover:bg-[#FAF7F4]"
                                    }`}
                                >
                                    <span>My Account &amp; Orders</span>
                                    {path === "/profile" && (
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#8b5e3c]" />
                                    )}
                                </Link>
                            </li>
                        )}
                    </ul>
                </nav>

                {/* Pinned Bottom Account & Cart Strip */}
                <div className='mt-auto border-t border-[#e8e0d5] bg-[#FAF7F4] p-4 space-y-3 shrink-0'>
                    <Link
                        href="/cart"
                        onClick={() => setOpen(false)}
                        className='flex items-center justify-between w-full rounded-xl bg-white border border-[#e8e0d5] px-3.5 py-2.5 text-xs font-medium text-[#2c2016]'
                    >
                        <span className='inline-flex items-center gap-2'>
                            <FaShoppingCart size={14} className="text-[#8b5e3c]" />
                            Shopping Bag
                        </span>
                        <span className='px-2 py-0.5 rounded-full bg-[#F0EBE3] text-[#8b5e3c] font-semibold'>
                            {data.length || 0}
                        </span>
                    </Link>

                    {user ? (
                        <div className='flex items-center justify-between gap-2 pt-1'>
                            <Link
                                href="/profile"
                                onClick={() => setOpen(false)}
                                className='flex items-center gap-2.5 min-w-0'
                            >
                                <div className='w-9 h-9 rounded-full bg-[#2c2016] text-white text-xs font-semibold flex items-center justify-center shrink-0'>
                                    {initials}
                                </div>
                                <div className='min-w-0'>
                                    <p className='text-xs font-semibold text-[#2c2016] truncate'>
                                        {user.name}
                                    </p>
                                    <p className='text-[11px] text-[#6d5c4d] truncate'>
                                        {user.email}
                                    </p>
                                </div>
                            </Link>
                            <button
                                type="button"
                                onClick={(e) => {
                                    setOpen(false);
                                    LogoutHandler(e);
                                }}
                                className='shrink-0 px-3 py-1.5 rounded-lg border border-[#e8e0d5] bg-white text-xs font-semibold text-[#8b5e3c] hover:bg-[#F0EBE3] cursor-pointer'
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            onClick={() => setOpen(false)}
                            className='block w-full text-center bg-[#2c2016] hover:bg-[#3f2e20] text-white py-2.5 rounded-xl text-xs font-semibold transition'
                        >
                            Sign In / Register
                        </Link>
                    )}
                </div>
            </aside>
        </>
    )
}
