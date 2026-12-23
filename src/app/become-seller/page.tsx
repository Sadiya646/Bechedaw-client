"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
} from "lucide-react";

interface SellerApplication {
  shopName: string;
  phone: string;
  address: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BecomeSellerPage() {
  const { data: session, isPending } = useSession();

  const [shopName, setShopName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [nid, setNid] = useState("");
  const [bio, setBio] = useState("");

  const [statusLoading, setStatusLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<
    "none" | "pending" | "approved" | "rejected"
  >("none");
  const [application, setApplication] = useState<SellerApplication | null>(null);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isAlreadySeller = userRole === "seller" || userRole === "admin";

  useEffect(() => {
    if (!session?.user?.id || isAlreadySeller) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setStatusLoading(false);
      return;
    }

    const fetchStatus = async () => {
      try {
        const res = await fetch(`${API_URL}/api/seller/status/${session.user.id}`, {
          cache: "no-store",
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setApplicationStatus(data.status || "none");
          setApplication(data.application || null);
        }
      } catch {
        // silent fail
      } finally {
        setStatusLoading(false);
      }
    };

    fetchStatus();
  }, [session?.user?.id, isPending, isAlreadySeller]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please login first to apply.");
      return;
    }

    if (!shopName.trim() || !phone.trim() || !address.trim()) {
      toast.error("Please fill in Shop Name, Phone, and Address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/seller/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userId: session.user.id,
          userName: session.user.name,
          userEmail: session.user.email,
          shopName: shopName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          nid: nid.trim(),
          bio: bio.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to submit application.");
        return;
      }

      toast.success("Application submitted! Waiting for admin approval.");
      setApplicationStatus("pending");
      setApplication(data.application);
    } catch {
      toast.error("Network error. Make sure backend server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || statusLoading) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-brand" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <Store className="h-12 w-12 text-brand opacity-70" />
        <h1 className="mt-3 font-display text-2xl font-bold text-foreground">
          Login to Become a Seller
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Sign in to your LoopMart account to apply for a verified seller account.
        </p>
        <Link
          href="/login"
          className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  if (isAlreadySeller) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <CheckCircle2 className="h-14 w-14 text-emerald-600" />
        <h1 className="mt-3 font-display text-2xl font-bold text-foreground">
          You are already a Seller!
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Start posting your ads and managing orders from your Seller Dashboard.
        </p>
        <Link
          href="/dashboard/seller"
          className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Go to Seller Dashboard
        </Link>
      </div>
    );
  }

  if (applicationStatus === "pending") {
    return (
      <div className="container-page max-w-xl py-16">
        <div className="rounded-2xl border border-amber-200 bg-card p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <Clock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-foreground">
            Application Under Review
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Thank you for applying,{" "}
            <strong className="text-foreground">{session.user.name}</strong>! Our
            admin team is reviewing your request for{" "}
            <strong className="text-foreground">{application?.shopName}</strong>.
          </p>
          <div className="mt-5 rounded-xl bg-muted/60 p-4 text-left text-xs text-muted-foreground space-y-1">
            <p>
              <strong>Phone:</strong> {application?.phone}
            </p>
            <p>
              <strong>Address:</strong> {application?.address}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <span className="font-bold uppercase text-amber-600">Pending</span>
            </p>
          </div>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 sm:py-12">
      <div className="container-page max-w-2xl">
        <Link
          href="/"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="mb-6">
          <h1 className="font-display text-3xl font-extrabold text-foreground flex items-center gap-2.5">
            <Store className="h-7 w-7 text-brand" />
            Become a Verified Seller
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sell your pre-owned or new items safely across Bangladesh on LoopMart.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-foreground">
              Shop / Store Name *
            </label>
            <div className="relative">
              <Store className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Dhaka Tech Hub"
                className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-foreground">
                Phone Number *
              </label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-foreground">
                NID / Trade License (Optional)
              </label>
              <div className="relative">
                <FileText className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={nid}
                  onChange={(e) => setNid(e.target.value)}
                  placeholder="For faster verification"
                  className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-foreground">
              Business / Pickup Address *
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area, City (e.g. Tejgaon, Dhaka)"
                className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-foreground">
              Short Bio / What will you sell? (Optional)
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell buyers a bit about your products..."
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
            />
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-brand/5 border border-brand/20 p-3.5 text-xs text-foreground/80">
            <ShieldCheck className="h-4 w-4 shrink-0 text-brand mt-0.5" />
            <span>
              Once approved as a Seller, you can post, edit, and manage listings
              and receive orders. Note: Seller accounts cannot purchase items.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white shadow-md hover:bg-brand-dark disabled:opacity-60 transition"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Application...
              </>
            ) : (
              <>
                <Store className="h-4 w-4" />
                Submit Seller Application
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}