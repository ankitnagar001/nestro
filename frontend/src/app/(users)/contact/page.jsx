"use client";

import client from "@/utils/helper";
import React, { useEffect, useState } from "react";
import { IoCallOutline } from "react-icons/io5";
import { MdOutlineEmail } from "react-icons/md";
import { IoMdTime } from "react-icons/io";
import { FiMapPin } from "react-icons/fi";
import { IoIosSend } from "react-icons/io";
import {
  CheckCircle2,
  Clock,
  Copy,
  MessageSquareText,
  Search,
} from "lucide-react";
import { toast } from "sonner";

const STORAGE_KEY = "nestro_guest_enquiries";

export default function Conatctpage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    subject: "General Enquiry",
    message: "",
  });
  const [lastCreated, setLastCreated] = useState(null);

  const [trackForm, setTrackForm] = useState({ ticketId: "", email: "" });
  const [tracking, setTracking] = useState(false);
  const [trackedEnquiries, setTrackedEnquiries] = useState([]);

  useEffect(() => {
    let active = true;

    // Prefill form silently if user happens to be logged in
    client
      .get("/user/get-me")
      .then((res) => {
        if (!active || !res.data?.success || !res.data.user) return;
        const u = res.data.user;
        const parts = (u.name || "").split(" ");
        setForm((prev) => ({
          ...prev,
          firstName: prev.firstName || parts[0] || "",
          lastName: prev.lastName || parts.slice(1).join(" ") || "",
          email: prev.email || u.email || "",
        }));
      })
      .catch(() => {});

    // Auto-load recent enquiries submitted from this browser (works for guests too)
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved) && saved.length > 0) {
        client
          .post("/contact/track", { tickets: saved })
          .then((res) => {
            if (active && res.data?.success) {
              setTrackedEnquiries(res.data.contacts || []);
            }
          })
          .catch(() => {});
      }
    } catch {
      // ignore localStorage errors
    }

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.email || !form.message) {
      toast.error("Please fill all required fields");
      return;
    }
    try {
      setLoading(true);
      const res = await client.post("/contact/create", form);
      if (res.data.success) {
        const created = res.data.contact;
        toast.success(res.data.message);
        setLastCreated(created);
        setTrackForm({
          ticketId: created?.ticketId || "",
          email: created?.email || form.email,
        });

        if (created?.ticketId && created?.email) {
          try {
            const existing = JSON.parse(
              localStorage.getItem(STORAGE_KEY) || "[]"
            );
            const next = [
              { ticketId: created.ticketId, email: created.email },
              ...(Array.isArray(existing) ? existing : []).filter(
                (t) => t.ticketId !== created.ticketId
              ),
            ].slice(0, 8);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          } catch {
            // ignore storage errors
          }

          setTrackedEnquiries((prev) => [
            created,
            ...prev.filter((item) => item._id !== created._id),
          ]);
        }

        setForm((prev) => ({
          ...prev,
          subject: "General Enquiry",
          message: "",
        }));
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!trackForm.ticketId.trim() || !trackForm.email.trim()) {
      toast.error("Please enter both your Ticket ID and Email");
      return;
    }
    try {
      setTracking(true);
      const res = await client.post("/contact/track", {
        ticketId: trackForm.ticketId.trim(),
        email: trackForm.email.trim(),
      });
      if (res.data.success && res.data.contacts?.length) {
        const found = res.data.contacts[0];
        setTrackedEnquiries((prev) => [
          found,
          ...prev.filter((item) => item._id !== found._id),
        ]);
        toast.success("Enquiry details loaded");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          "No enquiry matched that Ticket ID & Email"
      );
    } finally {
      setTracking(false);
    }
  };

  const copyTicket = (ticketId) => {
    navigator.clipboard?.writeText(ticketId);
    toast.success(`Copied ${ticketId}`);
  };

  return (
    <div className="max-w-7xl w-full mx-auto font-inter py-6">
      <div className="px-6 pt-4 pb-2">
        <h6 className="uppercase text-[10px] font-normal tracking-[2px] text-[#8b5e3c]">
          Get in touch
        </h6>
        <h1 className="text-[26px] font-medium text-[#1e1e1e]">
          We&apos;d love to hear from you
        </h1>
        <p className="text-[13px] text-[#6b7280]">
          Whether it&apos;s a question, a custom order, or just a love note —
          we&apos;re here.
        </p>
      </div>

      <div className="w-full p-6 flex flex-col lg:flex-row justify-between gap-6">
        {/* Left side */}
        <div className="w-full lg:w-[42%]">
          <div className="p-6 bg-white border rounded-xl border-[#e8e0d5] space-y-5">
            <div className="flex gap-4 items-center">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#F5EDE4] text-[#8b5e3c]">
                <IoCallOutline />
              </div>
              <div>
                <p className="uppercase text-[11px] tracking-[1px] text-[#6b7280]">
                  Phone
                </p>
                <p className="text-[13px] font-medium">+91 98765 43210</p>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#F5EDE4] text-[#8b5e3c]">
                <MdOutlineEmail />
              </div>
              <div>
                <p className="uppercase text-[11px] tracking-[1px] text-[#6b7280]">
                  Email
                </p>
                <p className="text-[13px] font-medium">hello@Nestro.in</p>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#F5EDE4] text-[#8b5e3c]">
                <IoMdTime />
              </div>
              <div>
                <p className="uppercase text-[11px] tracking-[1px] text-[#6b7280]">
                  Hours
                </p>
                <p className="text-[13px] font-medium">
                  Mon – Sat, 10am – 7pm IST
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-center">
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#F5EDE4] text-[#8b5e3c]">
                <FiMapPin />
              </div>
              <div>
                <p className="uppercase text-[11px] tracking-[1px] text-[#6b7280]">
                  Flagship Showroom
                </p>
                <p className="text-[13px] font-medium">
                  MI Road, Jaipur, Rajasthan
                </p>
              </div>
            </div>
          </div>

          <div className="w-full h-44 mt-6 rounded-xl overflow-hidden bg-[#2c2016]">
            <iframe
              title="Nestro Flagship Showroom Location - MI Road, Jaipur"
              src="https://www.google.com/maps?q=MI+Road,Jaipur,Rajasthan&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>

        {/* Right Side: Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="w-full lg:w-[58%] p-7 bg-white font-normal border rounded-xl border-[#e8e0d5]"
        >
          <div>
            <h6 className="font-medium text-[#1e1e1e] mb-1 text-lg">
              Send us a message
            </h6>
            <p className="text-[12px] mb-5 text-[#6b7280] font-normal">
              No account needed — every query gets a trackable Ticket ID.
            </p>
          </div>

          {lastCreated?.ticketId && (
            <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-emerald-900">
                  Enquiry submitted! Save your Ticket ID to track replies anytime:
                </p>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Reference:{" "}
                  <span className="font-mono font-bold">
                    {lastCreated.ticketId}
                  </span>{" "}
                  ({lastCreated.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyTicket(lastCreated.ticketId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer self-start sm:self-auto"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy ID
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-[11px] mb-1 tracking-[1px] text-[#6b7280]">
                First Name *
              </p>
              <input
                type="text"
                name="firstName"
                required
                value={form.firstName}
                onChange={handleChange}
                placeholder="Ankit"
                className="h-10 bg-[#fafaf9] border border-[#e8e0d5] rounded-md focus:border-[#c6a27e] text-[13px] px-3 w-full outline-none"
              />
            </div>

            <div>
              <p className="text-[11px] mb-1 tracking-[1px] text-[#6b7280]">
                Last Name
              </p>
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Nagar"
                className="h-10 bg-[#fafaf9] border border-[#e8e0d5] rounded-md focus:border-[#c6a27e] text-[13px] px-3 w-full outline-none"
              />
            </div>
          </div>

          <div className="w-full mt-4">
            <p className="text-[11px] mb-1 tracking-[1px] text-[#6b7280]">
              Email *
            </p>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="ankit@Nestro.in"
              className="h-10 bg-[#fafaf9] border border-[#e8e0d5] rounded-md focus:border-[#c6a27e] text-[13px] px-3 w-full outline-none"
            />
          </div>

          <div className="w-full mt-4">
            <p className="text-[11px] mb-1 tracking-[1px] text-[#6b7280]">
              Subject
            </p>
            <select
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="h-10 bg-[#fafaf9] border border-[#e8e0d5] rounded-md text-[13px] px-3 w-full outline-none"
            >
              <option>General Enquiry</option>
              <option>Product information</option>
              <option>Order Support</option>
              <option>Return &amp; Refund</option>
              <option>Custom order</option>
            </select>
          </div>

          <div className="w-full mt-4">
            <p className="text-[11px] mb-1 tracking-[1px] text-[#6b7280]">
              Message *
            </p>
            <textarea
              name="message"
              required
              rows={4}
              value={form.message}
              onChange={handleChange}
              placeholder="Type your message here..."
              className="bg-[#fafaf9] border border-[#e8e0d5] rounded-md focus:border-[#c6a27e] text-[13px] p-3 w-full outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-5 tracking-[1px] flex items-center gap-2 justify-center w-full h-10 rounded-md bg-[#8b5e3c] text-[#FFF8F3] text-[13px] hover:bg-[#704625] transition cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? "Sending..." : "Send Message"}</span>
            <IoIosSend />
          </button>
        </form>
      </div>

      {/* Track Query Section (Works for Unregistered Guests & Registered Users) */}
      <section className="px-6 pt-4 pb-10">
        <div className="bg-white border border-[#e8e0d5] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#e8e0d5] pb-5">
            <div>
              <p className="uppercase text-[10px] tracking-[2px] text-[#8b5e3c]">
                Enquiry Status &amp; Replies
              </p>
              <h2 className="text-xl font-medium text-[#1e1e1e] mt-1">
                Track Your Query (No Login Required)
              </h2>
              <p className="text-xs text-[#6b7280] mt-1">
                Enter your Ticket ID and email address to check status or read our
                team&apos;s reply — even if you haven&apos;t registered.
              </p>
            </div>

            <form
              onSubmit={handleTrackSubmit}
              className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto"
            >
              <input
                type="text"
                value={trackForm.ticketId}
                onChange={(e) =>
                  setTrackForm({ ...trackForm, ticketId: e.target.value })
                }
                placeholder="Ticket ID (e.g. NST-482910)"
                className="h-10 bg-[#fafaf9] border border-[#e8e0d5] rounded-lg px-3 text-xs outline-none focus:border-[#8b5e3c] sm:w-48 font-mono"
              />
              <input
                type="email"
                value={trackForm.email}
                onChange={(e) =>
                  setTrackForm({ ...trackForm, email: e.target.value })
                }
                placeholder="Your email address"
                className="h-10 bg-[#fafaf9] border border-[#e8e0d5] rounded-lg px-3 text-xs outline-none focus:border-[#8b5e3c] sm:w-52"
              />
              <button
                type="submit"
                disabled={tracking}
                className="h-10 px-4 rounded-lg bg-[#2c2016] hover:bg-[#3f2e20] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
              >
                <Search className="h-3.5 w-3.5" />
                {tracking ? "Checking..." : "Check Status"}
              </button>
            </form>
          </div>

          {trackedEnquiries.length === 0 ? (
            <div className="bg-[#FAF7F4] rounded-xl p-6 text-center text-xs text-[#6b7280]">
              <MessageSquareText className="h-6 w-6 mx-auto text-[#8b5e3c] mb-2" />
              Your submitted enquiries from this browser (or looked up by Ticket
              ID) will appear here with live updates and admin replies.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {trackedEnquiries.map((item) => (
                <div
                  key={item._id || item.ticketId}
                  className="rounded-xl border border-[#e8e0d5] bg-[#FAF7F4]/60 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#8b5e3c]">
                        {item.ticketId || `#${item._id?.slice(-6).toUpperCase()}`}
                      </span>
                      <h3 className="text-sm font-semibold text-[#1e1e1e] mt-0.5">
                        {item.subject}
                      </h3>
                      <p className="text-[11px] text-[#6b7280]">
                        {new Date(item.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        item.status === "Resolved"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"
                      }`}
                    >
                      {item.status === "Resolved" ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {item.status || "New"}
                    </span>
                  </div>

                  <p className="text-xs text-[#4b4239] bg-white border border-[#e8e0d5] rounded-lg p-3 leading-relaxed">
                    {item.message}
                  </p>

                  {item.adminReply ? (
                    <div className="rounded-lg bg-[#2c2016] text-white p-3 text-xs space-y-1">
                      <p className="text-[10px] uppercase tracking-wider text-[#d6bfa7] font-semibold">
                        Nestro Support Reply
                      </p>
                      <p className="leading-relaxed">{item.adminReply}</p>
                    </div>
                  ) : (
                    <p className="text-[11px] text-[#6b7280] italic">
                      Our support team has received your message and will respond
                      shortly.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
