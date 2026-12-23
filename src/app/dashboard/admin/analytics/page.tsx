"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BarChart3,
  Loader2,
  AlertCircle,
  TrendingUp,
  ShoppingBag,
  Package,
  Users,
  PieChart,
  Layers,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AnalyticsData {
  summary: {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalListings: number;
    totalOrders: number;
    deliveredOrders: number;
    totalRevenue: number;
    pendingSellerApps: number;
  };
  listingStatusDistribution: { status: string; count: number }[];
  popularCategories: { category: string; count: number }[];
  monthlyTrends: { month: string; orders: number; revenue: number }[];
  sellerApplicationStats: { status: string; count: number }[];
}

const statusStyles: Record<string, { bar: string; badge: string }> = {
  active: {
    bar: "from-emerald-500 to-green-600",
    badge: "bg-emerald-500/10 text-emerald-700",
  },
  pending: {
    bar: "from-amber-400 to-orange-500",
    badge: "bg-amber-500/10 text-amber-700",
  },
  sold: {
    bar: "from-blue-500 to-indigo-600",
    badge: "bg-blue-500/10 text-blue-700",
  },
  approved: {
    bar: "from-emerald-500 to-green-600",
    badge: "bg-emerald-500/10 text-emerald-700",
  },
  rejected: {
    bar: "from-rose-500 to-red-600",
    badge: "bg-rose-500/10 text-rose-700",
  },
};

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API_URL}/api/admin/analytics`, {
          cache: "no-store",
          credentials: "include",
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Failed to load analytics");
        }
        setData(await res.json());
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load analytics from server. Make sure backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-4">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
        <p className="mt-3 text-sm font-medium text-muted-foreground">
          Crunching live MongoDB analytics...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
          <p className="mt-2 text-sm font-semibold text-destructive">{error}</p>
        </div>
      </div>
    );
  }

  const {
    summary,
    listingStatusDistribution,
    popularCategories,
    monthlyTrends,
    sellerApplicationStats,
  } = data;

  const maxCategoryCount = Math.max(
    1,
    ...popularCategories.map((c) => c.count)
  );
  const totalStatusListings = Math.max(
    1,
    listingStatusDistribution.reduce((acc, s) => acc + s.count, 0)
  );
  const maxMonthlyRevenue = Math.max(
    1,
    ...monthlyTrends.map((m) => m.revenue)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Fancy Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#14532d] via-[#166534] to-[#15803d] p-6 text-white shadow-lg sm:p-8">
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold uppercase tracking-widest">
              <BarChart3 className="h-4 w-4" />
              Live MongoDB Aggregation
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Platform Analytics
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-emerald-100/90">
              Real-time revenue trends, category demand, listing health, and
              seller growth insights.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Revenue",
                val: `৳ ${summary.totalRevenue.toLocaleString()}`,
                icon: TrendingUp,
              },
              {
                label: "Orders",
                val: summary.totalOrders.toLocaleString(),
                icon: ShoppingBag,
              },
              {
                label: "Listings",
                val: summary.totalListings.toLocaleString(),
                icon: Package,
              },
              {
                label: "Users",
                val: summary.totalUsers.toLocaleString(),
                icon: Users,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-2xl bg-white/10 p-3.5 backdrop-blur-sm border border-white/15"
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-100">
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </div>
                  <p className="mt-1.5 text-lg font-extrabold tracking-tight">
                    {item.val}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Revenue Vertical Column Chart */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-foreground">
                Monthly Revenue & Orders
              </h2>
              <p className="text-xs text-muted-foreground">
                Last 6 active months
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>

          {monthlyTrends.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No monthly order data yet.
            </p>
          ) : (
            <div className="flex h-56 items-end justify-around gap-4 border-b border-border pb-3 pt-6">
              {monthlyTrends.map((m) => {
                const heightPct = Math.max(
                  14,
                  Math.round((m.revenue / maxMonthlyRevenue) * 100)
                );
                return (
                  <div
                    key={m.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-2 max-w-[90px]"
                  >
                    <span className="text-[11px] font-bold text-foreground">
                      ৳ {m.revenue.toLocaleString()}
                    </span>
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className="w-full rounded-t-xl bg-gradient-to-t from-[#166534] to-[#22c55e] shadow-sm transition-all duration-700"
                        style={{ height: `${heightPct}%` }}
                        title={`${m.orders} orders · ৳ ${m.revenue.toLocaleString()}`}
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-bold text-foreground">
                        {m.month}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {m.orders} orders
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Popular Categories Bar Chart */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-foreground">
                Popular Categories
              </h2>
              <p className="text-xs text-muted-foreground">
                Top categories by active listings
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <Layers className="h-5 w-5" />
            </div>
          </div>

          {popularCategories.length === 0 ? (
            <p className="py-16 text-center text-sm text-muted-foreground">
              No category data yet.
            </p>
          ) : (
            <div className="space-y-5">
              {popularCategories.map((cat) => {
                const widthPct = Math.max(
                  10,
                  Math.round((cat.count / maxCategoryCount) * 100)
                );
                return (
                  <div key={cat.category} className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="capitalize text-foreground">
                        {cat.category}
                      </span>
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-muted-foreground">
                        {cat.count} items
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#15803d] to-[#34d399] transition-all duration-700"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Listing Status Distribution */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-foreground">
                Listing Status Distribution
              </h2>
              <p className="text-xs text-muted-foreground">
                Percentage share across all listings
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
              <PieChart className="h-5 w-5" />
            </div>
          </div>

          {listingStatusDistribution.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No listings yet.
            </p>
          ) : (
            <div className="space-y-4">
              {listingStatusDistribution.map((item) => {
                const pct = Math.round(
                  (item.count / totalStatusListings) * 100
                );
                const style = statusStyles[item.status] || {
                  bar: "from-slate-500 to-slate-600",
                  badge: "bg-muted text-foreground",
                };
                return (
                  <div key={item.status} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${style.badge}`}
                      >
                        {item.status}
                      </span>
                      <span className="text-xs font-bold text-foreground">
                        {item.count}{" "}
                        <span className="font-medium text-muted-foreground">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${style.bar}`}
                        style={{ width: `${Math.max(6, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Seller Applications Breakdown */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-display text-lg font-extrabold text-foreground">
              Seller Applications
            </h2>
            <p className="text-xs text-muted-foreground">
              Breakdown by approval status
            </p>
          </div>

          {sellerApplicationStats.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              No seller applications yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {sellerApplicationStats.map((app) => {
                const style = statusStyles[app.status] || {
                  bar: "",
                  badge: "bg-muted text-foreground",
                };
                return (
                  <div
                    key={app.status}
                    className="rounded-2xl border border-border bg-muted/20 p-5 text-center"
                  >
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${style.badge}`}
                    >
                      {app.status}
                    </span>
                    <p className="mt-3 font-display text-3xl font-extrabold text-foreground">
                      {app.count}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}