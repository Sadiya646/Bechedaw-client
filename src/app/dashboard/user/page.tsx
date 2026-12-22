"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, useSession } from "@/lib/auth-client";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Loader2,
  Package,
  Search,
  ShoppingBag,
  Star,
  Store,
  Truck,
  User,
  Wallet,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface BuyerOrder {
  _id: string;
  listingTitle?: string;
  title?: string;
  price?: number;
  amount?: number;
  sellerName?: string;
  status: string;
  paymentStatus?: string;
  createdAt?: string;
}

interface BuyerReview {
  _id: string;
  listingTitle?: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export default function UserDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [reviews, setReviews] = useState<BuyerReview[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const user = session?.user as
    | { id: string; name?: string; role?: string; email?: string }
    | undefined;
  const userId = user?.id;

  // Auth Guard: Logout thakle login page-e pathabe
  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  // Live Orders, Reviews & Wishlist fetch
  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const { data: tokenData } = await authClient.token();
        const token = tokenData?.token;

        const headers: HeadersInit = {
          "x-user-id": userId,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        };

        const [oRes, rRes, pRes] = await Promise.all([
          fetch(`${API_URL}/api/orders/buyer/${userId}`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
          fetch(`${API_URL}/api/reviews/user/${userId}`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
          fetch(`${API_URL}/api/user/profile/${userId}`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
        ]);

        const oData = oRes.ok ? await oRes.json() : [];
        const rData = rRes.ok ? await rRes.json() : [];
        const pData = pRes.ok ? await pRes.json() : null;

        setOrders(Array.isArray(oData) ? oData : []);
        setReviews(Array.isArray(rData) ? rData : []);
        setWishlistCount(
          Array.isArray(pData?.wishlist) ? pData.wishlist.length : 0
        );
      } catch {
        setOrders([]);
        setReviews([]);
        setWishlistCount(0);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [userId, isPending]);

  if (isPending || loading || !session?.user) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading buyer dashboard...
        </p>
      </div>
    );
  }

  const totalSpent = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.amount ?? o.price ?? 0), 0);

  const activeOrders = orders.filter(
    (o) =>
      o.status === "pending" ||
      o.status === "confirmed" ||
      o.status === "shipped"
  ).length;

  const deliveredOrders = orders.filter(
    (o) => o.status === "delivered"
  ).length;

  return (
    <div className="container-page max-w-6xl py-8 space-y-6">
      {/* Fancy Hero Banner (Seller Dashboard-er exact same theme) */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 left-1/3 h-40 w-40 rounded-full bg-amber-400/15 blur-2xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-200 backdrop-blur-sm">
              <ShoppingBag className="h-3.5 w-3.5" />
              Buyer Workspace
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back, {user?.name || "Buyer"}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/80">
              Track your orders, manage saved items, and share reviews on your
              LoopMart purchases.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/listings"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-400 transition"
            >
              <Search className="h-4 w-4" />
              Browse Listings
            </Link>
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/20 transition"
            >
              <ShoppingBag className="h-4 w-4" />
              My Orders ({orders.length})
            </Link>
            <Link
              href="/become-seller"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm hover:bg-white/20 transition"
            >
              <Store className="h-4 w-4" />
              Become a Seller
            </Link>
          </div>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-emerald-200 text-[11px] font-bold uppercase tracking-wider">
              <ShoppingBag className="h-3.5 w-3.5" />
              Total Orders
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{orders.length}</p>
            <p className="mt-1 text-[11px] text-emerald-100/75">
              {deliveredOrders} delivered · {activeOrders} active
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-sky-200 text-[11px] font-bold uppercase tracking-wider">
              <Wallet className="h-3.5 w-3.5" />
              Total Spent
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">
              ৳ {totalSpent.toLocaleString("en-BD")}
            </p>
            <p className="mt-1 text-[11px] text-emerald-100/75">
              Excluding cancelled orders
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-amber-200 text-[11px] font-bold uppercase tracking-wider">
              <Truck className="h-3.5 w-3.5" />
              Active Shipments
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{activeOrders}</p>
            <p className="mt-1 text-[11px] text-emerald-100/75">
              On the way or processing
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-rose-200 text-[11px] font-bold uppercase tracking-wider">
              <Heart className="h-3.5 w-3.5" />
              Wishlist Items
            </div>
            <p className="mt-1.5 text-2xl font-extrabold">{wishlistCount}</p>
            <p className="mt-1 text-[11px] text-emerald-100/75">
              Saved for later
            </p>
          </div>
        </div>
      </div>

      {/* Two-Column Overview Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Orders */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-foreground">
                Recent Orders
              </h2>
              <p className="text-xs text-muted-foreground">
                Your latest marketplace purchases
              </p>
            </div>
            <Link
              href="/dashboard/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-10 text-center">
              <Package className="mx-auto h-8 w-8 text-muted-foreground opacity-40" />
              <p className="mt-2 text-xs font-semibold text-foreground">
                You haven't placed any orders yet
              </p>
              <Link
                href="/listings"
                className="mt-3 inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
              >
                <Search className="h-3.5 w-3.5" /> Start Shopping
              </Link>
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
                      {order.listingTitle || order.title || "Product Order"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Seller:{" "}
                      <span className="font-semibold text-foreground">
                        {order.sellerName || "LoopMart Seller"}
                      </span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-emerald-600">
                      ৳{" "}
                      {Number(order.amount ?? order.price ?? 0).toLocaleString(
                        "en-BD"
                      )}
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

        {/* Recent Reviews & Quick Actions */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-foreground">
                Recent Reviews
              </h2>
              <p className="text-xs text-muted-foreground">
                Feedback you left for sellers
              </p>
            </div>
            <Link
              href="/dashboard/user/reviews"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline"
            >
              Manage Reviews <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-10 text-center">
              <Star className="mx-auto h-8 w-8 text-muted-foreground opacity-40" />
              <p className="mt-2 text-xs font-semibold text-foreground">
                No reviews submitted yet
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Deliveries can be reviewed from My Orders
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.slice(0, 3).map((review) => (
                <div
                  key={review._id}
                  className="rounded-2xl border border-border/70 p-3 hover:border-emerald-500/40 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-foreground">
                      {review.listingTitle || "Reviewed Item"}
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-600 shrink-0">
                      <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                      {review.rating}/5
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Quick Navigation Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/dashboard/orders"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-emerald-500/40"
        >
          <ShoppingBag className="h-6 w-6 text-emerald-600" />
          <h3 className="mt-3 font-bold text-foreground">My Orders</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Track status & receipts
          </p>
        </Link>

        <Link
          href="/wishlist"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-emerald-500/40"
        >
          <Heart className="h-6 w-6 text-rose-500" />
          <h3 className="mt-3 font-bold text-foreground">Wishlist</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            View your saved products
          </p>
        </Link>

        <Link
          href="/become-seller"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-emerald-500/40"
        >
          <Store className="h-6 w-6 text-sky-600" />
          <h3 className="mt-3 font-bold text-foreground">Become a Seller</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Start selling on LoopMart
          </p>
        </Link>

        <Link
          href="/dashboard/orders/profile"
          className="rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-emerald-500/40"
        >
          <User className="h-6 w-6 text-purple-600" />
          <h3 className="mt-3 font-bold text-foreground">Profile Settings</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Update name, phone & address
          </p>
        </Link>
      </div>
    </div>
  );
}