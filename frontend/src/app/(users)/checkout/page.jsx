"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Banknote,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { emptyCart } from "@/redux/features/cartSlice";
import client from "@/utils/helper";

const inputClass =
  "w-full border border-[#e6dccf] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm text-[#2c2016] placeholder:text-[#9a8b7c] outline-none focus:border-[#8b5e3c] focus:bg-white transition";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const cartData = useSelector((store) => store.cart);
  const items = cartData?.items || [];

  const [loading, setLoading] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [userProfile, setUserProfile] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressIdx, setSelectedAddressIdx] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: "",
    mobile: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
  });

  const [couponInput, setCouponInput] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [activeCoupons, setActiveCoupons] = useState([]);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zip: "",
  });

  useEffect(() => {
    let active = true;

    client
      .get("/user/get-me")
      .then((res) => {
        if (!active || !res.data?.success || !res.data.user) return;
        const u = res.data.user;
        const parts = (u.name || "").trim().split(/\s+/);
        const validAddresses = (Array.isArray(u.address) ? u.address : []).filter(
          (a) => a && a.addressLine
        );
        const defIdx = validAddresses.findIndex((a) => a.isDefault);

        setUserProfile({
          name: u.name || "",
          email: u.email || "",
          mobile: u.mobile || "",
        });
        setSavedAddresses(validAddresses);
        if (validAddresses.length > 0) {
          setSelectedAddressIdx(defIdx >= 0 ? defIdx : 0);
          setShowAddForm(false);
        }
        setNewAddr((prev) => ({
          ...prev,
          fullName: prev.fullName || u.name || "",
          mobile: prev.mobile || u.mobile || "",
        }));

        const defAddr = validAddresses[defIdx >= 0 ? defIdx : 0];
        setForm((prev) => ({
          ...prev,
          firstName: prev.firstName || parts[0] || "",
          lastName: prev.lastName || parts.slice(1).join(" ") || "",
          email: prev.email || u.email || "",
          phone: prev.phone || u.mobile || defAddr?.mobile || "",
          address: prev.address || defAddr?.addressLine || "",
          city: prev.city || defAddr?.city || "",
          zip: prev.zip || defAddr?.pincode || "",
        }));
      })
      .catch(() => { })
      .finally(() => {
        if (active) setLoadingAddresses(false);
      });

    client
      .get("/coupons?active=true")
      .then((res) => {
        if (active && res.data?.success) {
          setActiveCoupons(res.data.coupons || []);
        }
      })
      .catch(() => { });

    return () => {
      active = false;
    };
  }, []);

  const subtotal = useMemo(() => {
    const computed = items.reduce(
      (sum, item) => sum + Number(item.salePrice || 0) * (Number(item.qty) || 1),
      0
    );
    return computed || Number(cartData?.finalTotal) || 0;
  }, [items, cartData?.finalTotal]);

  const shippingFee = subtotal === 0 ? 0 : subtotal >= 50000 ? 0 : 499;
  const discountAmount = appliedCoupon
    ? Math.min(Number(appliedCoupon.discount || 0), subtotal)
    : 0;
  const totalAmount = Math.max(0, subtotal + shippingFee - discountAmount);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const applyPromoCode = async (codeOverride) => {
    const code = String(codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) {
      toast.error("Please enter a promo code");
      return;
    }
    if (subtotal <= 0) {
      toast.error("Add items to your cart first");
      return;
    }

    try {
      setApplyingCoupon(true);
      const res = await client.post("/coupons/apply", {
        code,
        orderAmount: subtotal,
      });
      if (res.data?.success) {
        setAppliedCoupon({
          code: res.data.coupon?.code || code,
          title: res.data.coupon?.title || "Promo applied",
          discount: res.data.discount || 0,
        });
        setCouponInput(code);
        toast.success(res.data.message);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Invalid coupon code");
    } finally {
      setApplyingCoupon(false);
    }
  };

  const removePromoCode = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    toast.success("Coupon removed");
  };

  const handleSaveNewAddress = async () => {
    if (savingAddress) return;
    if (
      !newAddr.fullName.trim() ||
      !newAddr.mobile.trim() ||
      !newAddr.addressLine.trim() ||
      !newAddr.city.trim() ||
      !newAddr.pincode.trim()
    ) {
      toast.error("Please fill all required address fields");
      return;
    }

    const cleanEntry = {
      fullName: newAddr.fullName.trim(),
      mobile: newAddr.mobile.trim(),
      addressLine: newAddr.addressLine.trim(),
      city: newAddr.city.trim(),
      state: newAddr.state.trim() || "India",
      pincode: newAddr.pincode.trim(),
      isDefault: Boolean(newAddr.isDefault),
    };

    const nextAddresses = cleanEntry.isDefault
      ? [...savedAddresses.map((a) => ({ ...a, isDefault: false })), cleanEntry]
      : [...savedAddresses, cleanEntry];

    try {
      setSavingAddress(true);
      const res = await client.put("/user/update-profile", {
        address: nextAddresses,
      });
      if (res.data?.success) {
        const updatedList = (res.data.user?.address || nextAddresses).filter(
          (a) => a && a.addressLine
        );
        setSavedAddresses(updatedList);
        setSelectedAddressIdx(Math.max(0, updatedList.length - 1));
        setShowAddForm(false);
        setNewAddr({
          fullName: userProfile?.name || "",
          mobile: userProfile?.mobile || "",
          addressLine: "",
          city: "",
          state: "",
          pincode: "",
          isDefault: false,
        });
        toast.success("Address saved!");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save address");
    } finally {
      setSavingAddress(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    const usingSaved = savedAddresses.length > 0 && !showAddForm;
    let shippingPayload;

    if (usingSaved) {
      const addr = savedAddresses[selectedAddressIdx] || savedAddresses[0];
      const nameParts = (addr?.fullName || userProfile?.name || "Customer")
        .trim()
        .split(/\s+/);
      shippingPayload = {
        firstName: nameParts[0] || "Customer",
        lastName: nameParts.slice(1).join(" ") || " ",
        email: userProfile?.email || form.email || "customer@nestro.in",
        phone: addr?.mobile || userProfile?.mobile || "",
        address: addr?.state && addr.state !== "India"
          ? `${addr.addressLine}, ${addr.state}`
          : addr?.addressLine || "",
        city: addr?.city || "",
        zip: addr?.pincode || "",
      };

      if (
        !shippingPayload.phone ||
        !shippingPayload.address ||
        !shippingPayload.city ||
        !shippingPayload.zip
      ) {
        toast.error("Selected address is incomplete. Please select or add another.");
        return;
      }
    } else if (savedAddresses.length > 0 && showAddForm) {
      toast.error("Please save your new address first or select a saved one");
      return;
    } else {
      if (
        !form.firstName ||
        !form.email ||
        !form.phone ||
        !form.address ||
        !form.city ||
        !form.zip
      ) {
        toast.error("Please fill all shipping details");
        return;
      }
      shippingPayload = {
        ...form,
        lastName: form.lastName?.trim() || " ",
      };
    }

    const saveFirstAddressIfNeeded = () => {
      if (savedAddresses.length === 0 && userProfile) {
        client
          .put("/user/update-profile", {
            address: [
              {
                fullName: `${form.firstName} ${form.lastName}`.trim(),
                mobile: form.phone.trim(),
                addressLine: form.address.trim(),
                city: form.city.trim(),
                state: "India",
                pincode: form.zip.trim(),
                isDefault: true,
              },
            ],
          })
          .catch(() => { });
      }
    };

    try {
      setLoading(true);

      if (paymentMethod === "ONLINE") {
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded) {
          toast.error("Failed to load Razorpay checkout. Please check your connection.");
          setLoading(false);
          return;
        }

        const createRes = await client.post("/order/razorpay/create-order", {
          items,
          shippingAddress: shippingPayload,
          subtotal,
          shippingFee,
          couponCode: appliedCoupon?.code || "",
        });

        const { key, razorpayOrder } = createRes.data || {};
        if (!key || !razorpayOrder?.id) {
          toast.error("Unable to start Razorpay payment");
          setLoading(false);
          return;
        }

        const options = {
          key,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency || "INR",
          name: "Nestro Furniture",
          description: `Order payment (${items.length} ${items.length === 1 ? "item" : "items"})`,
          order_id: razorpayOrder.id,
          prefill: {
            name: `${shippingPayload.firstName} ${shippingPayload.lastName}`.trim(),
            email: shippingPayload.email,
            contact: shippingPayload.phone,
          },
          theme: {
            color: "#8b5e3c",
          },
          modal: {
            ondismiss: () => {
              setLoading(false);
              toast.info("Payment cancelled");
            },
          },
          handler: async (response) => {
            try {
              const verifyRes = await client.post("/order/razorpay/verify", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                items,
                shippingAddress: shippingPayload,
                subtotal,
                shippingFee,
                couponCode: appliedCoupon?.code || "",
              });

              if (verifyRes.data?.success) {
                saveFirstAddressIfNeeded();
                toast.success("Payment verified & order placed!");
                dispatch(emptyCart());
                setPlacedOrder(verifyRes.data.order);
              }
            } catch (verifyErr) {
              toast.error(
                verifyErr?.response?.data?.message || "Payment verification failed"
              );
            } finally {
              setLoading(false);
            }
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on("payment.failed", (resp) => {
          toast.error(resp?.error?.description || "Payment failed. Please try again.");
          setLoading(false);
        });
        rzp.open();
        return;
      }

      const res = await client.post("/order/create", {
        items,
        shippingAddress: shippingPayload,
        subtotal,
        shippingFee,
        couponCode: appliedCoupon?.code || "",
        totalAmount,
        paymentMethod,
      });

      if (res.data.success) {
        saveFirstAddressIfNeeded();
        toast.success("Order placed successfully!");
        dispatch(emptyCart());
        setPlacedOrder(res.data.order);
      }
      setLoading(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to place order");
      setLoading(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="min-h-screen bg-[#FAF7F4] py-12 px-4 sm:px-6 font-inter">
        <div className="max-w-lg mx-auto bg-white border border-[#e6dccf] rounded-2xl p-6 sm:p-10 text-center space-y-5 shadow-xs">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <div>
            <p className="text-[11px] uppercase tracking-[2px] text-[#8b5e3c] font-semibold">
              Order Confirmed
            </p>
            <h1 className="text-2xl font-bold text-[#2c2016] mt-1">
              Thank you for shopping with Nestro
            </h1>
            <p className="text-xs sm:text-sm text-[#6d5c4d] mt-1.5">
              Order ID:{" "}
              <span className="font-mono font-semibold text-[#2c2016]">
                #{placedOrder._id?.slice(-6).toUpperCase()}
              </span>
            </p>
          </div>

          <div className="bg-[#FAF7F4] border border-[#e6dccf] rounded-xl p-4 text-left space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-[#6d5c4d]">Payment Method</span>
              <span className="font-semibold text-[#2c2016]">
                {placedOrder.paymentMethod === "ONLINE"
                  ? "Razorpay Online (Paid ✓)"
                  : placedOrder.paymentMethod}
              </span>
            </div>
            {placedOrder.razorpayPaymentId && (
              <div className="flex justify-between">
                <span className="text-[#6d5c4d]">Payment ID</span>
                <span className="font-mono text-xs text-[#2c2016]">
                  {placedOrder.razorpayPaymentId}
                </span>
              </div>
            )}
            {placedOrder.couponCode && (
              <div className="flex justify-between text-emerald-700">
                <span>Coupon ({placedOrder.couponCode})</span>
                <span className="font-semibold">
                  -₹{Number(placedOrder.discountAmount || 0).toLocaleString("en-IN")}
                </span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-[#e6dccf] font-bold text-[#8b5e3c] text-base">
              <span>Total Paid</span>
              <span>
                ₹{Number(placedOrder.totalAmount || 0).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/profile"
              className="flex-1 bg-[#2c2016] hover:bg-[#3f2e20] text-white py-3 rounded-xl text-sm font-semibold transition"
            >
              Track Order
            </Link>
            <Link
              href="/store"
              className="flex-1 border border-[#e6dccf] bg-[#FAF7F4] hover:bg-[#f2ebe2] text-[#2c2016] py-3 rounded-xl text-sm font-semibold transition"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F4] py-8 sm:py-10 px-4 sm:px-6 font-inter">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#e6dccf] pb-5">
          <div>
            <p className="text-[11px] uppercase tracking-[2px] text-[#8b5e3c] font-semibold">
              Secure Checkout
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#2c2016] mt-1">
              Complete Your Order
            </h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#6d5c4d]">
            <Link href="/cart" className="hover:text-[#8b5e3c] underline">
              Cart ({items.length})
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#2c2016]">
              Shipping &amp; Payment
            </span>
          </div>
        </div>

        <form
          onSubmit={handlePlaceOrder}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          {/* Left Column: Shipping, Delivery Schedule & Payment */}
          <div className="lg:col-span-7 space-y-5">
            {/* Shipping Card: Saved Addresses Selector OR Manual Form */}
            <div className="bg-white rounded-2xl border border-[#e6dccf] p-5 sm:p-7 space-y-5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe7dd] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#FAF7F4] border border-[#e6dccf] text-[#8b5e3c] flex items-center justify-center">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-semibold text-[#2c2016]">
                      {savedAddresses.length > 0 && showAddForm
                        ? "Add New Address"
                        : savedAddresses.length > 0
                          ? "Select Delivery Address"
                          : "Shipping & Contact Details"}
                    </h2>
                    <p className="text-xs text-[#6d5c4d]">
                      {savedAddresses.length > 0 && showAddForm
                        ? "Save a new address to your account for delivery"
                        : savedAddresses.length > 0
                          ? "Choose from your saved addresses"
                          : "Where should we deliver your furniture?"}
                    </p>
                  </div>
                </div>

                {savedAddresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAddForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8b5e3c] hover:text-[#6f482b] cursor-pointer"
                  >
                    {showAddForm ? (
                      <>Cancel</>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        Add New Address
                      </>
                    )}
                  </button>
                )}
              </div>

              {loadingAddresses ? (
                <div className="space-y-3 animate-pulse">
                  <div className="h-20 rounded-xl bg-[#FAF7F4] border border-[#e6dccf]" />
                  <div className="h-20 rounded-xl bg-[#FAF7F4] border border-[#e6dccf]" />
                </div>
              ) : savedAddresses.length > 0 && showAddForm ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={newAddr.fullName}
                        onChange={(e) =>
                          setNewAddr({ ...newAddr, fullName: e.target.value })
                        }
                        placeholder="Recipient full name"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                        Phone Number *
                      </label>
                      <input
                        type="text"
                        value={newAddr.mobile}
                        onChange={(e) =>
                          setNewAddr({ ...newAddr, mobile: e.target.value })
                        }
                        placeholder="+91 9876543210"
                        className={inputClass}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                        Full Street Address *
                      </label>
                      <textarea
                        rows={2}
                        value={newAddr.addressLine}
                        onChange={(e) =>
                          setNewAddr({ ...newAddr, addressLine: e.target.value })
                        }
                        placeholder="House no, apartment, street, landmark..."
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                        City *
                      </label>
                      <input
                        type="text"
                        value={newAddr.city}
                        onChange={(e) =>
                          setNewAddr({ ...newAddr, city: e.target.value })
                        }
                        placeholder="Jaipur"
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                          State
                        </label>
                        <input
                          type="text"
                          value={newAddr.state}
                          onChange={(e) =>
                            setNewAddr({ ...newAddr, state: e.target.value })
                          }
                          placeholder="Rajasthan"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                          PIN / ZIP Code *
                        </label>
                        <input
                          type="text"
                          value={newAddr.pincode}
                          onChange={(e) =>
                            setNewAddr({ ...newAddr, pincode: e.target.value })
                          }
                          placeholder="302001"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-[#4b3e33] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newAddr.isDefault}
                      onChange={(e) =>
                        setNewAddr({ ...newAddr, isDefault: e.target.checked })
                      }
                      className="accent-[#8b5e3c]"
                    />
                    Set as default address
                  </label>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={savingAddress}
                      onClick={handleSaveNewAddress}
                      className="bg-[#8b5e3c] hover:bg-[#704625] text-white px-5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
                    >
                      {savingAddress && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      {savingAddress ? "Saving..." : "Save Address"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="border border-[#e6dccf] px-4 py-2.5 rounded-xl text-xs font-medium text-[#6d5c4d] hover:bg-[#FAF7F4] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : savedAddresses.length > 0 ? (
                <div className="space-y-3">
                  {savedAddresses.map((addr, idx) => {
                    const selected = selectedAddressIdx === idx;
                    return (
                      <label
                        key={addr._id || idx}
                        className={`flex items-start gap-3.5 border rounded-xl p-4 cursor-pointer transition ${selected
                            ? "border-[#8b5e3c] bg-[#FAF7F4] ring-1 ring-[#8b5e3c]/20"
                            : "border-[#e6dccf] hover:border-[#c6a27e]"
                          }`}
                      >
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={selected}
                          onChange={() => setSelectedAddressIdx(idx)}
                          className="accent-[#8b5e3c] mt-1 shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[#2c2016]">
                                {addr.fullName}
                              </span>
                              {addr.isDefault && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#8b5e3c]/10 text-[#8b5e3c]">
                                  Default
                                </span>
                              )}
                            </div>
                            {selected && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8b5e3c]">
                                <Check className="h-3.5 w-3.5" />
                                Delivering here
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#4b3e33] leading-relaxed">
                            {addr.addressLine}
                          </p>
                          <p className="text-xs text-[#6d5c4d]">
                            {addr.city}
                            {addr.state ? `, ${addr.state}` : ""} — {addr.pincode}
                          </p>
                          <p className="text-xs text-[#6d5c4d]">
                            Phone:{" "}
                            <span className="font-medium text-[#2c2016]">
                              {addr.mobile}
                            </span>
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                      First Name *
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={form.firstName}
                      onChange={handleChange}
                      required
                      placeholder="John"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={form.lastName}
                      onChange={handleChange}
                      required
                      placeholder="Doe"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="john@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      placeholder="+91 9876543210"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                      Full Street Address *
                    </label>
                    <textarea
                      rows={3}
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      required
                      placeholder="House no, apartment, street, landmark..."
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      required
                      placeholder="Jaipur"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block mb-1.5 text-xs font-medium text-[#6d5c4d]">
                      PIN / ZIP Code *
                    </label>
                    <input
                      type="text"
                      name="zip"
                      value={form.zip}
                      onChange={handleChange}
                      required
                      placeholder="302001"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Payment Method Card */}
            <div className="bg-white rounded-2xl border border-[#e6dccf] p-5 sm:p-7 space-y-4 shadow-2xs">
              <h2 className="text-base font-semibold text-[#2c2016]">
                Payment Method
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-start gap-3 border rounded-xl p-4 cursor-pointer transition ${paymentMethod === "COD"
                      ? "border-[#8b5e3c] bg-[#FAF7F4]"
                      : "border-[#e6dccf] hover:border-[#c6a27e]"
                    }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="accent-[#8b5e3c] mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[#2c2016]">
                      <Banknote className="h-4 w-4 text-[#8b5e3c]" />
                      Cash on Delivery
                    </div>
                    <p className="text-xs text-[#6d5c4d] mt-0.5">
                      Pay at doorstep after inspection
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 border rounded-xl p-4 cursor-pointer transition ${paymentMethod === "ONLINE"
                      ? "border-[#8b5e3c] bg-[#FAF7F4]"
                      : "border-[#e6dccf] hover:border-[#c6a27e]"
                    }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === "ONLINE"}
                    onChange={() => setPaymentMethod("ONLINE")}
                    className="accent-[#8b5e3c] mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-[#2c2016]">
                      <CreditCard className="h-4 w-4 text-[#8b5e3c]" />
                      Pay Online (Razorpay)
                    </div>
                    <p className="text-xs text-[#6d5c4d] mt-0.5">
                      UPI, Cards, Netbanking &amp; Wallets · Verified checkout
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary + Coupons */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#e6dccf] p-5 sm:p-7 h-fit lg:sticky lg:top-24 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-[#efe7dd] pb-3.5">
              <h2 className="text-lg font-bold text-[#2c2016] flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#8b5e3c]" />
                Order Summary ({items.length})
              </h2>
              <Link
                href="/cart"
                className="text-xs font-medium text-[#8b5e3c] hover:underline"
              >
                Edit Bag
              </Link>
            </div>

            {items.length === 0 ? (
              <div className="py-6 text-center space-y-3 border-b border-[#efe7dd]">
                <p className="text-sm text-[#6d5c4d]">Your cart is empty.</p>
                <Link
                  href="/store"
                  className="inline-block text-xs font-semibold text-[#8b5e3c] underline"
                >
                  Browse Furniture
                </Link>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto no-scrollbar border-b border-[#efe7dd] pb-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.thumbnail || "/placeholder.png"}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover border border-[#e6dccf] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#2c2016] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#6d5c4d]">
                          Qty: {item.qty} × ₹
                          {Number(item.salePrice || 0).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-[#2c2016] shrink-0">
                      ₹
                      {Number(
                        (item.salePrice || 0) * (item.qty || 1)
                      ).toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Promo Code / Coupon Box */}
            <div className="space-y-2.5 border-b border-[#efe7dd] pb-4">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#2c2016]">
                <Tag className="h-3.5 w-3.5 text-[#8b5e3c]" />
                Apply Coupon / Offer Code
              </label>

              {appliedCoupon ? (
                <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs">
                  <div>
                    <span className="font-mono font-bold text-emerald-800">
                      {appliedCoupon.code}
                    </span>
                    <span className="text-emerald-700 ml-2">
                      Saved ₹
                      {Number(discountAmount).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removePromoCode}
                    className="text-emerald-700 hover:text-rose-600 cursor-pointer"
                    aria-label="Remove coupon"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) =>
                      setCouponInput(e.target.value.toUpperCase())
                    }
                    placeholder="Enter promo code (e.g. NESTRO15)"
                    className="flex-1 border border-[#e6dccf] bg-[#FAF7F4] rounded-xl px-3 py-2 text-xs font-mono uppercase outline-none focus:border-[#8b5e3c]"
                  />
                  <button
                    type="button"
                    disabled={applyingCoupon || items.length === 0}
                    onClick={() => applyPromoCode()}
                    className="px-4 py-2 rounded-xl bg-[#2c2016] hover:bg-[#3f2e20] text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
                  >
                    {applyingCoupon && (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    )}
                    Apply
                  </button>
                </div>
              )}

              {/* Active Admin Coupons Quick Chips */}
              {!appliedCoupon && activeCoupons.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCoupons.slice(0, 4).map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => applyPromoCode(c.code)}
                      className="text-[11px] px-2.5 py-1 rounded-full border border-dashed border-[#c6a27e] bg-[#FAF7F4] hover:bg-[#f2ebe2] text-[#8b5e3c] font-medium transition cursor-pointer"
                      title={c.title}
                    >
                      <span className="font-mono font-bold">{c.code}</span> ·{" "}
                      {c.discountType === "percentage"
                        ? `${c.discountValue}% OFF`
                        : `₹${c.discountValue} OFF`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#6d5c4d]">
                <span>Subtotal</span>
                <span className="font-medium text-[#2c2016]">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex justify-between text-[#6d5c4d]">
                <span>Shipping</span>
                <span className="font-medium text-[#2c2016]">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-700 font-semibold">Free</span>
                  ) : (
                    `₹${shippingFee}`
                  )}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span>-₹{discountAmount.toLocaleString("en-IN")}</span>
                </div>
              )}

              <div className="flex justify-between text-xl font-bold text-[#2c2016] pt-3 border-t border-[#efe7dd]">
                <span>Total Payable</span>
                <span className="text-[#8b5e3c]">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="submit"
                disabled={loading || items.length === 0}
                className="w-full bg-[#8b5e3c] hover:bg-[#704625] text-white py-3.5 rounded-xl font-semibold text-sm transition cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading
                  ? "Placing Order..."
                  : `Place Order · ₹${totalAmount.toLocaleString("en-IN")}`}
              </button>

              <button
                type="button"
                onClick={() => router.push("/store")}
                className="w-full border border-[#e6dccf] bg-[#FAF7F4] hover:bg-[#f2ebe2] text-[#2c2016] py-3 rounded-xl font-medium text-sm transition cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>

            <div className="pt-2 flex items-center justify-center gap-4 text-[11px] text-[#6d5c4d]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#8b5e3c]" />
                100% Transit Insured
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="h-3.5 w-3.5 text-[#8b5e3c]" />
                White-Glove Assembly
              </span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
