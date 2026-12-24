"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";

interface CheckoutListing {
  _id: string;
  title: string;
  price: number;
  location: string;
  condition: string;
  images?: string[];
  sellerId: string;
  sellerName?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const listingId = searchParams.get("listingId");
  const { data: session, isPending } = useSession();

  const [listing, setListing] = useState<CheckoutListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";

  const isOwner = Boolean(
    session?.user?.id &&
      listing?.sellerId &&
      String(listing.sellerId) === session.user.id
  );

  useEffect(() => {
    if (!listingId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    const fetchListing = async () => {
      try {
        const res = await fetch(`${API_URL}/api/listings/${listingId}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Not found");
        const data: CheckoutListing = await res.json();
        setListing(data);
      } catch {
        setListing(null);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [listingId]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please login first to place an order.");
      router.push("/login");
      return;
    }

    if (isOwner) {
      toast.error("You cannot buy your own listing.");
      return;
    }

    if (!listing) return;

    if (!phone.trim() || !address.trim()) {
      toast.error("Please enter your phone number and delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const { data: tokenData } = await authClient.token();
      const token = tokenData?.token;

      const authHeaders: HeadersInit = {
        "Content-Type": "application/json",
        "x-user-id": session.user.id,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      // Online payment via SSLCommerz
      if (paymentMethod === "SSLCommerz (Online)") {
        const res = await fetch(`${API_URL}/api/payments/sslcommerz/init`, {
          method: "POST",
          headers: authHeaders,
          credentials: "include",
          body: JSON.stringify({
            listingId: listing._id,
            buyerPhone: phone.trim(),
            shippingAddress: address.trim(),
          }),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.url) {
          toast.error(data.error || "Failed to initiate SSLCommerz payment.");
          return;
        }

        window.location.href = data.url;
        return;
      }

      // Cash on Delivery
      const res = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: authHeaders,
        credentials: "include",
        body: JSON.stringify({
          listingId: listing._id,
          listingTitle: listing.title,
          listingImage: listing.images?.[0] || "",
          price: listing.price,
          sellerId: listing.sellerId,
          sellerName: listing.sellerName || "Seller",
          buyerId: session.user.id,
          buyerRole: userRole,
          buyerName: session.user.name || "Buyer",
          buyerPhone: phone.trim(),
          shippingAddress: address.trim(),
          paymentMethod,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to place order.");
        return;
      }

      toast.success("Order placed successfully!");
      router.push("/dashboard/orders");
    } catch {
      toast.error("Network error. Make sure backend server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-brand" />
      </div>
    );
  }

  if (isOwner) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          You cannot buy your own listing
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse other listings on LoopMart to place an order.
        </p>
        <Link
          href="/listings"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </Link>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Item not found for checkout
        </h1>
        <Link
          href="/listings"
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page max-w-4xl py-8">
      <Link
        href={`/listings/${listing._id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Product
      </Link>

      <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl mb-6">
        Checkout
      </h1>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        {/* Left: Delivery Form */}
        <form
          onSubmit={handlePlaceOrder}
          className="md:col-span-3 space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="font-display text-lg font-bold text-foreground">
            Delivery Information
          </h2>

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
                className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-sm focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-foreground">
              Full Delivery Address *
            </label>
            <div className="relative">
              <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area, City (e.g. Tejgaon, Dhaka)"
                className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-sm focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-foreground">
              Payment Method
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {["Cash on Delivery", "SSLCommerz (Online)"].map((method) => {
                const active = paymentMethod === method;
                return (
                  <button
                    type="button"
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-bold transition ${
                      active
                        ? "border-brand bg-brand/10 text-brand ring-1 ring-brand"
                        : "border-border bg-background text-foreground hover:border-brand/40"
                    }`}
                  >
                    <span>{method}</span>
                    {active && <CheckCircle2 className="h-4 w-4" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white shadow-md hover:bg-brand-dark disabled:opacity-60 transition"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {paymentMethod === "SSLCommerz (Online)"
                  ? "Redirecting to Payment..."
                  : "Placing Order..."}
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Confirm Order (৳ {Number(listing.price).toLocaleString("en-BD")})
              </>
            )}
          </button>
        </form>

        {/* Right: Order Summary */}
        <div className="md:col-span-2 h-fit rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
          <h2 className="font-display text-base font-bold text-foreground">
            Order Summary
          </h2>

          <div className="flex gap-3">
            <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-muted border border-border">
              {listing.images?.[0] && (
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground line-clamp-2">
                {listing.title}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {listing.condition} · {listing.location}
              </p>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Item Price</span>
              <span className="font-semibold text-foreground">
                ৳ {Number(listing.price).toLocaleString("en-BD")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span className="font-semibold text-emerald-600">Free</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-extrabold">
              <span>Total</span>
              <span className="text-brand">
                ৳ {Number(listing.price).toLocaleString("en-BD")}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl bg-muted/50 p-3 text-[11px] text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-brand" />
              Standard delivery across Bangladesh
            </p>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Verified buyer protection
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-brand" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}