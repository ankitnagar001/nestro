"use client"
import { decreaseQuantity, increaseQuantity, removeFromcart } from "@/redux/features/cartSlice";
import client from "@/utils/helper";
import Link from "next/link";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";

function Cart() {

    const dispatcher = useDispatch()
    const cartData = useSelector((store) => store?.cart)
    const items = cartData?.items || [];

    const handleIncrease = async (item) => {
        dispatcher(increaseQuantity({ id: item.id }));
        const userId = localStorage.getItem("user");
        if (userId) {
            try {
                await client.patch("/cart/update", { userId, pid: item.id, qty: item.qty + 1 });
            } catch (e) { console.log(e); }
        }
    };

    const handleDecrease = async (item) => {
        dispatcher(decreaseQuantity({ id: item.id }));
        const userId = localStorage.getItem("user");
        if (userId) {
            try {
                await client.patch("/cart/update", { userId, pid: item.id, qty: item.qty - 1 });
            } catch (e) { console.log(e); }
        }
    };

    const handleRemove = async (item) => {
        dispatcher(removeFromcart({ id: item.id }));
        toast.success("Item removed from cart");
        const userId = localStorage.getItem("user");
        if (userId) {
            try {
                await client.post("/cart/remove", { userId, pid: item.id });
            } catch (e) { console.log(e); }
        }
    };

    const originalTotal = Number(cartData?.OrignalTotal) || 0;
    const finalTotal = Number(cartData?.finalTotal) || 0;
    const discountSavings = Math.max(0, originalTotal - finalTotal);

    return (
        <div className="min-h-screen bg-[#FAF7F4] px-5 py-8 md:px-12">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-black">
                        Shopping Cart
                    </h1>

                    <p className="text-gray-600 mt-2">
                        Review your items before checkout
                    </p>
                </div>

                {items.length === 0 ? (
                    <div className="bg-white border border-[#F0EBE3] rounded-2xl p-12 text-center shadow-sm">
                        <h2 className="text-xl font-semibold text-black mb-2">Your cart is empty</h2>
                        <p className="text-sm text-gray-500 mb-6">Explore our handcrafted furniture collection to get started.</p>
                        <Link href="/store" className="inline-block bg-[#8b5e3c] text-white px-6 py-3 rounded-lg text-sm font-medium hover:opacity-90 transition">
                            Browse Store
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-4">

                            {items.map((item) => (
                                <div
                                    key={item.id}
                                    className="bg-white border border-[#F0EBE3] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-5 shadow-sm"
                                >

                                    <img
                                        src={item.thumbnail || "https://images.unsplash.com/photo-1758448511322-8bfc73daf606?auto=format&fit=crop&w=200&q=80"}
                                        alt={item.name}
                                        className="w-24 h-24 rounded-lg object-cover bg-[#F0EBE3]"
                                    />


                                    <div className="flex-1">

                                        <Link href={`/store/product_deatils/${item.id}`} className="text-lg font-semibold text-black hover:text-[#8b5e3c] transition">
                                            {item.name}
                                        </Link>


                                        <div className="flex items-center gap-2 mt-1">
                                            <p className="text-sm font-medium text-[#1e1e1e]">
                                                ₹{Number(item.salePrice).toLocaleString("en-IN")}
                                            </p>
                                            {item.originalPrice > item.salePrice && (
                                                <p className="text-xs line-through text-gray-400">
                                                    ₹{Number(item.originalPrice).toLocaleString("en-IN")}
                                                </p>
                                            )}
                                        </div>


                                        <div className="flex items-center gap-3 mt-4">

                                            <button
                                                type="button"
                                                onClick={() => handleDecrease(item)}
                                                className="border border-[#e8e0d5] text-black px-2.5 py-0.5 rounded-md hover:bg-[#F0EBE3] hover:text-[#8b5e3c] transition cursor-pointer"
                                            >
                                                -
                                            </button>


                                            <span className="text-black font-medium">
                                                {item.qty}
                                            </span>


                                            <button
                                                type="button"
                                                onClick={() => handleIncrease(item)}
                                                className="border border-[#e8e0d5] text-black px-2.5 py-0.5 rounded-md hover:bg-[#F0EBE3] hover:text-[#8b5e3c] transition cursor-pointer"
                                            >
                                                +
                                            </button>

                                        </div>

                                    </div>


                                    <div className="sm:text-right flex sm:flex-col justify-between items-center sm:items-end">

                                        <p className="font-semibold text-black">
                                            ₹{Number(item.salePrice * item.qty).toLocaleString("en-IN")}
                                        </p>


                                        <button
                                            type="button"
                                            onClick={() => handleRemove(item)}
                                            className="mt-3 text-xs text-red-600 px-2.5 py-1 rounded-md hover:bg-red-50 transition cursor-pointer"
                                        >
                                            Remove
                                        </button>

                                    </div>

                                </div>
                            ))}

                        </div>


                        {/* Order Summary */}
                        <div className="bg-white border border-[#F0EBE3] rounded-xl p-6 shadow-sm h-fit sticky top-24">

                            <h2 className="text-xl font-semibold text-black">
                                Order Summary
                            </h2>


                            <div className="mt-5 space-y-3 text-sm text-gray-600">

                                <div className="flex justify-between">
                                    <span>Subtotal (MRP)</span>
                                    <span className="text-black">
                                        ₹{originalTotal.toLocaleString("en-IN")}
                                    </span>
                                </div>

                                {discountSavings > 0 && (
                                    <div className="flex justify-between text-green-700">
                                        <span>Discount</span>
                                        <span>-₹{discountSavings.toLocaleString("en-IN")}</span>
                                    </div>
                                )}

                                <div className="flex justify-between">
                                    <span>Delivery</span>
                                    <span className="text-black">
                                        {finalTotal >= 50000 ? "Free" : "₹499"}
                                    </span>
                                </div>

                            </div>


                            <div className="mt-5 bg-[#F0EBE3] rounded-lg p-4 flex justify-between text-black font-semibold">
                                <span>Total</span>
                                <span>
                                    ₹{(finalTotal + (finalTotal >= 50000 ? 0 : 499)).toLocaleString("en-IN")}
                                </span>
                            </div>


                            <Link href="/checkout">
                                <button className="cursor-pointer mt-6 w-full bg-[#8b5e3c] text-white py-3 rounded-lg hover:bg-[#704625] transition font-medium">
                                    Proceed to Checkout
                                </button>
                            </Link>

                            <Link href="/store" className="block text-center mt-3 text-xs text-[#8b5e3c] hover:underline">
                                Continue Shopping
                            </Link>

                        </div>

                    </div>
                )}

            </div>
        </div>
    );
};

export default Cart;