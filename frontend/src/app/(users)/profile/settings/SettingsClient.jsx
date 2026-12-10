"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaPlus, FaTrash } from "react-icons/fa";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import client from "@/utils/helper";
import ProfileSidebar from "@/component/website/profile/ProfileSidebar";
import ProfileSubHeader from "@/component/website/profile/ProfileSubHeader";

export default function SettingsClient({ initialUser }) {
  const router = useRouter();
  const cartItems = useSelector((store) => store.cart?.items) || [];
  const [user, setUser] = useState(initialUser);
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: initialUser?.name || "",
    mobile: initialUser?.mobile || "",
  });

  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddressIdx, setEditingAddressIdx] = useState(null);
  const [addressForm, setAddressForm] = useState({
    fullName: initialUser?.name || "",
    mobile: initialUser?.mobile || "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false,
  });

  const savedAddresses = user?.address || [];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (saving) return;
    try {
      setSaving(true);
      const res = await client.put("/user/update-profile", {
        name: profileForm.name,
        mobile: profileForm.mobile,
      });
      if (res.data.success) {
        setUser(res.data.user);
        toast.success("Contact details updated");
        router.refresh();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const openAddAddressForm = () => {
    setEditingAddressIdx(null);
    setAddressForm({
      fullName: user?.name || "",
      mobile: user?.mobile || "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
      isDefault: savedAddresses.length === 0,
    });
    setAddressFormOpen(true);
  };

  const openEditAddressForm = (idx, addr) => {
    setEditingAddressIdx(idx);
    setAddressForm({
      fullName: addr.fullName || user?.name || "",
      mobile: addr.mobile || user?.mobile || "",
      addressLine: addr.addressLine || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.pincode || "",
      isDefault: Boolean(addr.isDefault),
    });
    setAddressFormOpen(true);
  };

  const persistAddresses = async (nextAddresses, successMsg) => {
    if (saving) return;
    try {
      setSaving(true);
      const res = await client.put("/user/update-profile", {
        address: nextAddresses,
      });
      if (res.data.success) {
        setUser(res.data.user);
        toast.success(successMsg);
        setAddressFormOpen(false);
        setEditingAddressIdx(null);
        router.refresh();
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update addresses");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAddressItem = async (e) => {
    e.preventDefault();
    if (
      !addressForm.fullName.trim() ||
      !addressForm.mobile.trim() ||
      !addressForm.addressLine.trim() ||
      !addressForm.city.trim() ||
      !addressForm.state.trim() ||
      !addressForm.pincode.trim()
    ) {
      toast.error("Please fill all address fields");
      return;
    }

    const existing = Array.isArray(user?.address) ? [...user.address] : [];
    const entry = {
      fullName: addressForm.fullName.trim(),
      mobile: addressForm.mobile.trim(),
      addressLine: addressForm.addressLine.trim(),
      city: addressForm.city.trim(),
      state: addressForm.state.trim(),
      pincode: addressForm.pincode.trim(),
      isDefault: Boolean(addressForm.isDefault),
    };

    let nextAddresses =
      editingAddressIdx !== null && editingAddressIdx >= 0
        ? existing.map((item, i) =>
            i === editingAddressIdx ? { ...item, ...entry } : item
          )
        : [...existing, entry];

    if (entry.isDefault) {
      const targetIdx =
        editingAddressIdx !== null ? editingAddressIdx : nextAddresses.length - 1;
      nextAddresses = nextAddresses.map((item, i) => ({
        ...item,
        isDefault: i === targetIdx,
      }));
    }

    await persistAddresses(
      nextAddresses,
      editingAddressIdx !== null ? "Address updated" : "Address added"
    );
  };

  const handleSetDefaultAddress = async (idx) => {
    const nextAddresses = savedAddresses.map((item, i) => ({
      ...item,
      isDefault: i === idx,
    }));
    await persistAddresses(nextAddresses, "Default address updated");
  };

  const handleDeleteAddress = async (idx) => {
    const nextAddresses = savedAddresses.filter((_, i) => i !== idx);
    if (nextAddresses.length > 0 && !nextAddresses.some((a) => a.isDefault)) {
      nextAddresses[0] = { ...nextAddresses[0], isDefault: true };
    }
    await persistAddresses(nextAddresses, "Address removed");
  };

  return (
    <div className="min-h-screen bg-[#FAF7F4] py-6 sm:py-10 px-3 sm:px-6 font-inter">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ProfileSidebar bagCount={cartItems.length} />

          <main className="lg:col-span-9 space-y-5">
            <ProfileSubHeader
              title="Profile & Saved Addresses"
              subtitle="Manage your contact info and delivery locations"
              backHref="/profile"
              backLabel="Back to Account"
            />

            {/* Contact Form */}
            <form
              onSubmit={handleSaveProfile}
              className="bg-white border border-[#e8e0d5] rounded-2xl p-5 sm:p-7 space-y-5"
            >
              <div className="border-b border-[#efe7dd] pb-3">
                <h2 className="text-base font-semibold text-[#1e1e1e]">
                  Contact Details
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Account name and primary mobile number
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                    className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    value={profileForm.mobile}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, mobile: e.target.value })
                    }
                    placeholder="+91 9876543210"
                    className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-[#8b5e3c] hover:bg-[#734b2e] text-white px-6 py-2.5 rounded-xl text-sm font-medium cursor-pointer disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Contact"}
                </button>
                <Link
                  href="/profile"
                  className="border border-[#e8e0d5] px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-[#FAF7F4]"
                >
                  Back
                </Link>
              </div>
            </form>

            {/* Saved Delivery Addresses */}
            <div className="bg-white border border-[#e8e0d5] rounded-2xl p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe7dd] pb-3">
                <div>
                  <h2 className="text-base font-semibold text-[#1e1e1e]">
                    Saved Delivery Addresses ({savedAddresses.length})
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Add multiple addresses and set a default for checkout
                  </p>
                </div>
                {!addressFormOpen && (
                  <button
                    type="button"
                    onClick={openAddAddressForm}
                    className="inline-flex items-center gap-1.5 bg-[#8b5e3c] hover:bg-[#734b2e] text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition"
                  >
                    <FaPlus size={11} />
                    Add New Address
                  </button>
                )}
              </div>

              {addressFormOpen ? (
                <form onSubmit={handleSaveAddressItem} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.fullName}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, fullName: e.target.value })
                        }
                        placeholder="Recipient name"
                        className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1.5">
                        Mobile Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.mobile}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, mobile: e.target.value })
                        }
                        placeholder="+91 9876543210"
                        className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-medium text-gray-600 block mb-1.5">
                        Street / House Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.addressLine}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, addressLine: e.target.value })
                        }
                        placeholder="House No, Street, Area"
                        className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 block mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.city}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, city: e.target.value })
                        }
                        placeholder="Jaipur"
                        className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-gray-600 block mb-1.5">
                          State *
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.state}
                          onChange={(e) =>
                            setAddressForm({ ...addressForm, state: e.target.value })
                          }
                          placeholder="Rajasthan"
                          className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 block mb-1.5">
                          PIN Code *
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.pincode}
                          onChange={(e) =>
                            setAddressForm({ ...addressForm, pincode: e.target.value })
                          }
                          placeholder="302001"
                          className="w-full border border-[#e8e0d5] bg-[#FAF7F4] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#8b5e3c]"
                        />
                      </div>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addressForm.isDefault}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, isDefault: e.target.checked })
                      }
                      className="accent-[#8b5e3c]"
                    />
                    Set as default delivery address
                  </label>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-[#8b5e3c] hover:bg-[#734b2e] text-white px-6 py-2.5 rounded-xl text-sm font-medium cursor-pointer disabled:opacity-60"
                    >
                      {saving
                        ? "Saving..."
                        : editingAddressIdx !== null
                        ? "Update Address"
                        : "Save Address"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAddressFormOpen(false);
                        setEditingAddressIdx(null);
                      }}
                      className="border border-[#e8e0d5] px-5 py-2.5 rounded-xl text-sm text-gray-600 hover:bg-[#FAF7F4] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : savedAddresses.length === 0 ? (
                <div className="text-center py-8 bg-[#FAF7F4] border border-dashed border-[#e8e0d5] rounded-xl space-y-2.5">
                  <p className="text-sm font-medium text-gray-700">
                    No delivery addresses saved yet
                  </p>
                  <button
                    type="button"
                    onClick={openAddAddressForm}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8b5e3c] hover:underline cursor-pointer"
                  >
                    <FaPlus size={10} /> Add your first address
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {savedAddresses.map((addr, idx) => (
                    <div
                      key={addr._id || idx}
                      className={`rounded-xl border p-4 space-y-2 transition ${
                        addr.isDefault
                          ? "border-[#8b5e3c] bg-[#FAF7F4]"
                          : "border-[#e8e0d5] bg-[#FAF7F4]/50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[#1e1e1e]">
                            {addr.fullName}
                          </span>
                          {addr.isDefault && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#8b5e3c]/15 text-[#8b5e3c]">
                              Default
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => openEditAddressForm(idx, addr)}
                            className="text-[#8b5e3c] hover:underline font-medium cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleDeleteAddress(idx)}
                            className="text-rose-600 hover:text-rose-700 cursor-pointer disabled:opacity-50"
                            aria-label="Delete address"
                          >
                            <FaTrash size={11} />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-gray-700 leading-relaxed">
                        {addr.addressLine}
                      </p>
                      <p className="text-xs text-gray-500">
                        {addr.city}, {addr.state} — {addr.pincode}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-gray-600">
                          Phone:{" "}
                          <strong className="text-[#1e1e1e]">{addr.mobile}</strong>
                        </span>
                        {!addr.isDefault && (
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleSetDefaultAddress(idx)}
                            className="text-[11px] font-semibold text-[#8b5e3c] hover:underline cursor-pointer disabled:opacity-50"
                          >
                            Set Default
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
