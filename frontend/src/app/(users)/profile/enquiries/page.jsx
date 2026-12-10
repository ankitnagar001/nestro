"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { FaRegEnvelope } from "react-icons/fa";
import { useSelector } from "react-redux";
import client from "@/utils/helper";
import ProfileSidebar from "@/component/website/profile/ProfileSidebar";
import ProfileSubHeader from "@/component/website/profile/ProfileSubHeader";

export default function MyEnquiriesPage() {
  const cartItems = useSelector((store) => store.cart?.items) || [];
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    client
      .get("/contact/my-enquiries")
      .then((res) => {
        if (active && res.data?.success) {
          setEnquiries(res.data.contacts || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F4] py-6 sm:py-10 px-3 sm:px-6 font-inter">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <ProfileSidebar bagCount={cartItems.length} />

          <main className="lg:col-span-9 space-y-4">
            <ProfileSubHeader
              title="My Enquiries"
              subtitle={`${enquiries.length} ${
                enquiries.length === 1 ? "enquiry" : "enquiries"
              }`}
              backHref="/profile"
              backLabel="Back to Account"
              rightAction={
                <Link
                  href="/contact"
                  className="inline-block bg-[#8b5e3c] hover:bg-[#734b2e] text-white px-3.5 py-2 rounded-xl text-xs font-semibold transition"
                >
                  + New Enquiry
                </Link>
              }
            />

            <div className="bg-white border border-[#e8e0d5] rounded-2xl p-4 sm:p-6">
              {loading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2">
                  <Loader2 className="h-6 w-6 animate-spin text-[#8b5e3c]" />
                  <p className="text-xs text-gray-500">Loading enquiries...</p>
                </div>
              ) : enquiries.length === 0 ? (
                <div className="bg-[#FAF7F4] rounded-xl p-8 text-center">
                  <FaRegEnvelope
                    className="mx-auto text-[#8b5e3c] mb-2"
                    size={26}
                  />
                  <p className="text-sm font-medium text-gray-700">
                    No enquiries yet
                  </p>
                  <p className="text-xs text-gray-500 mt-1 mb-4">
                    Have a question about furniture customization or an order?
                    Send us a message.
                  </p>
                  <Link
                    href="/contact"
                    className="inline-block bg-[#8b5e3c] text-white px-5 py-2.5 rounded-lg text-xs font-semibold"
                  >
                    Contact Support
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {enquiries.map((item) => (
                    <div
                      key={item._id}
                      className="rounded-xl border border-[#e8e0d5] bg-[#FAF7F4]/60 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          {item.ticketId && (
                            <span className="font-mono text-xs font-bold text-[#8b5e3c]">
                              {item.ticketId}
                            </span>
                          )}
                          <h2 className="text-sm font-semibold text-[#1e1e1e]">
                            {item.subject}
                          </h2>
                          <p className="text-[11px] text-gray-500">
                            {new Date(item.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            item.status === "Resolved"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {item.status || "New"}
                        </span>
                      </div>

                      <p className="text-xs text-gray-700 bg-white border border-[#e8e0d5] rounded-lg p-3 leading-relaxed">
                        {item.message}
                      </p>

                      {item.adminReply && (
                        <div className="rounded-lg bg-[#2c2016] text-white p-3 text-xs space-y-1">
                          <p className="text-[10px] uppercase tracking-wider text-[#d6bfa7] font-semibold">
                            Nestro Support Reply
                          </p>
                          <p className="leading-relaxed">{item.adminReply}</p>
                        </div>
                      )}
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
