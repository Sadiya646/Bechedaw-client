"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import SellerReviewsSection from "@/components/SellerReviewsSection";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Package,
  PlusCircle,
  ShoppingBag,
  Store,
  TrendingUp,
  Truck,
  Wallet,
  Eye,
  AlertCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface SellerListing {
  _id: string;
  title: string;
  price: number;
  status: string;
  views?: number;
  images?: string[];
  category?: string;
  createdAt?: string;
}

interface SellerOrder {
  _id: string;
  listingTitle: string;
  price: number;
  buyerName: string;
  status: string;
  paymentStatus?: string;
  createdAt?: string;
}

export default function SellerDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const user = session?.user as
    | { id: string; name: string; role?: string; sellerStatus?: string }
    | undefined;
  const sellerId = user?.id;
  const isApprovedSeller =
    user?.role === "seller" && user?.sellerStatus === "approved";

  // Auth & RBAC Redirect Guard
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
      return;
    }
    if (user?.role !== "seller") {
      router.replace("/unauthorized");
    }
  }, [isPending, session, user?.role, router]);

  useEffect(() => {
    // Only fetch seller listings/orders once the seller is approved
    if (!sellerId || !isApprovedSeller) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        let token: string | undefined;
        try {
          const { data: tokenData } = await authClient.token();
          token = tokenData?.token;
        } catch {
          token = undefined;
        }

        const headers: HeadersInit = {
          "x-user-id": sellerId,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };

        const [lRes, oRes] = await Promise.all([
          fetch(`${API_URL}/api/seller/listings/${sellerId}`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
          fetch(`${API_URL}/api/orders/seller/${sellerId}`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
        ]);
        const lData = lRes.ok ? await lRes.json() : [];
        const oData = oRes.ok ? await oRes.json() : [];
        setListings(Array.isArray(lData) ? lData : []);
        setOrders(Array.isArray(oData) ? oData : []);
      } catch {
        setListings([]);
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [sellerId, isApprovedSeller, isPending]);

  if (isPending || loading || !session?.user || user?.role !== "seller") {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading seller dashboard...
        </p>
      </div>
    );
  }

  // Rejected seller guard
  if (user.sellerStatus === "rejected") {
    return (
      <div className="container-page max-w-2xl py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/15 text-red-600">
          <AlertCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-foreground">
          Seller Application Rejected
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Unfortunately, your seller application was not approved. Please contact
          support or update your details and try again.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  // Pending / unapproved seller guard (blocks "pending", "none", or missing sellerStatus)
  if (user.sellerStatus !== "approved") {
    return (
      <div className="container-page max-w-2xl py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600">
          <Clock className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-foreground">
          Seller Account Pending Approval
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your seller application is currently under review by the admin team.
          Once approved, you will be able to post listings and manage sales here.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
          Status: {user.sellerStatus || "pending"}
        </div>
        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const activeListings = listings.filter(
    (l) => l.status === "active" || l.status === "approved"
  ).length;
  const pendingListings = listings.filter((l) => l.status === "pending").length;
  const soldListings = listings.filter((l) => l.status === "sold").length;

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.price || 0), 0);

  const pendingShipments = orders.filter(
    (o) => o.status === "pending" || o.status === "confirmed"
  ).length;

  return (
    <div className="container-page max-w-6xl py-8 space-y-6">
      {/* Fancy Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-amber-400/15 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-200 backdrop-blur-sm">
              <Store className="h-3.5 w-3.5" />
              Seller Workspace
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl flex items-center gap-2">
              Welcome back, {user?.name || "Seller"}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/80">
              Monitor your listings, incoming buyer orders, and store revenue at a glance.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/dashboard/seller/listings/create"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-400 transition"
            >
              <PlusCircle className="h-4 w-4" />
              Post New Ad
            </Link>
            <Link
              href="/dashboard/seller/sales"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/20 transition"
            >
              <ShoppingBag className="h-4 w-4" />
              My Sales ({orders.length})
            </Link>
            <Link
              href="/dashboard/seller/purchases"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/20 transition"
            >
              <Package className="h-4 w-4" />
              My Purchases
            </Link>
          </div>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-emerald-200 text-[11px] font-bold uppercase tracking-wider">
              <Package className="h-3.5 w-3.5" />
              Total Listings
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{listings.length}</p>
            <p className="mt-1 text-[11px] text-emerald-100/75">
              {activeListings} active · {pendingListings} pending · {soldListings} sold
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sky-200 text-[11px] font-bold uppercase tracking-wider">
              <ShoppingBag className="h-3.5 w-3.5" />
              Orders Received
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{orders.length}</p>
            <p className="mt-1 text-[11px] text-emerald-100/75">
              All incoming buyer orders
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-amber-200 text-[11px] font-bold uppercase tracking-wider">
              <Truck className="h-3.5 w-3.5" />
              Pending Ship
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{pendingShipments}</p>
            <p className="mt-1 text-[11px] text-emerald-100/75">
              Ready to dispatch
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-teal-200 text-[11px] font-bold uppercase tracking-wider">
              <Wallet className="h-3.5 w-3.5" />
              Total Revenue
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">
              ৳ {totalRevenue.toLocaleString("en-BD")}
            </p>
            <p className="mt-1 text-[11px] text-emerald-100/75 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> Excluding cancelled
            </p>
          </div>
        </div>
      </div>

      {/* Two-Column Overview Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Listings */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-foreground">
                Recent Listings
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest products you posted
              </p>
            </div>
            <Link
              href="/dashboard/seller/listings"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {listings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-10 text-center">
              <Package className="mx-auto h-8 w-8 text-muted-foreground opacity-40" />
              <p className="mt-2 text-xs font-semibold text-foreground">
                No listings posted yet
              </p>
              <Link
                href="/dashboard/seller/listings/create"
                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Create First Ad
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {listings.slice(0, 4).map((item) => (
                <div
                  key={item._id}
                  className="flex items-center gap-3 rounded-2xl border border-border/70 p-3 hover:border-emerald-500/40 transition"
                >
                  <div className="h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-muted border border-border">
                    {item.images?.[0] ? (
                      <img
                        src={item.images[0]}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Package className="h-4 w-4 opacity-40" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">
                      {item.title}
                    </p>
                    <p className="text-xs font-extrabold text-emerald-600">
                      ৳ {Number(item.price || 0).toLocaleString("en-BD")}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-bold uppercase text-foreground">
                      {item.status}
                    </span>
                    <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-muted-foreground">
                      <Eye className="h-3 w-3" /> {item.views ?? 0}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Incoming Orders */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-foreground">
                Recent Orders Received
              </h2>
              <p className="text-xs text-muted-foreground">
                Latest purchases from buyers
              </p>
            </div>
            <Link
              href="/dashboard/seller/sales"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline"
            >
              Manage Sales <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-10 text-center">
              <ShoppingBag className="mx-auto h-8 w-8 text-muted-foreground opacity-40" />
              <p className="mt-2 text-xs font-semibold text-foreground">
                No incoming orders yet
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 4).map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 p-3 hover:border-emerald-500/40 transition"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">
                      {order.listingTitle}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Buyer:{" "}
                      <span className="font-semibold text-foreground">
                        {order.buyerName}
                      </span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-emerald-600">
                      ৳ {Number(order.price || 0).toLocaleString("en-BD")}
                    </p>
                    <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase text-foreground">
                      {order.status === "delivered" ? (
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                      ) : order.status === "shipped" ? (
                        <Truck className="h-3 w-3 text-sky-600" />
                      ) : (
                        <Clock className="h-3 w-3 text-amber-600" />
                      )}
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Live Authentic Buyer Reviews */}
      {sellerId && <SellerReviewsSection sellerId={sellerId} />}
    </div>
  );
}