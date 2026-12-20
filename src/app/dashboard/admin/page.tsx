"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  TrendingUp,
  Clock,
  Loader2,
  AlertCircle,
  BarChart3,
  ArrowRight,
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

const statusColors: Record<string, string> = {
  active: "bg-emerald-500",
  pending: "bg-amber-500",
  sold: "bg-blue-500",
  approved: "bg-emerald-500",
  rejected: "bg-red-500",
};

export default function AdminDashboardPage() {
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
        });
        if (!res.ok) throw new Error("Failed to load analytics");
        const json = await res.json();
        setData(json);
      } catch {
        setError(
          "Could not load analytics from server. Make sure backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
        <p className="mt-3 text-sm text-muted-foreground">
          Loading platform analytics...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
        <p className="mt-2 text-sm font-semibold text-destructive">{error}</p>
      </div>
    );
  }

  const { summary, listingStatusDistribution, popularCategories, monthlyTrends, sellerApplicationStats } = data;

  const maxCategoryCount = Math.max(
    1,
    ...popularCategories.map((c) => c.count)
  );
  const maxListingStatusCount = Math.max(
    1,
    ...listingStatusDistribution.map((s) => s.count)
  );
  const maxMonthlyRevenue = Math.max(
    1,
    ...monthlyTrends.map((m) => m.revenue)
  );

  const statCards = [
    {
      label: "Total Revenue",
      value: `৳ ${summary.totalRevenue.toLocaleString()}`,
      sub: `${summary.deliveredOrders} delivered orders`,
      icon: TrendingUp,
      href: "/dashboard/admin/orders",
    },
    {
      label: "Total Users",
      value: summary.totalUsers.toLocaleString(),
      sub: `${summary.totalBuyers} buyers`,
      icon: Users,
      href: "/dashboard/admin/users",
    },
    {
      label: "Total Sellers",
      value: summary.totalSellers.toLocaleString(),
      sub: `${summary.pendingSellerApps} pending applications`,
      icon: Store,
      href: "/dashboard/admin/sellers",
    },
    {
      label: "Total Listings",
      value: summary.totalListings.toLocaleString(),
      sub: "Across all categories",
      icon: Package,
      href: "/dashboard/admin/listings",
    },
    {
      label: "Total Orders",
      value: summary.totalOrders.toLocaleString(),
      sub: "Platform-wide orders",
      icon: ShoppingBag,
      href: "/dashboard/admin/orders",
    },
    {
      label: "Pending Apps",
      value: summary.pendingSellerApps.toLocaleString(),
      sub: "Needs admin review",
      icon: Clock,
      href: "/dashboard/admin/sellers",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live platform statistics powered by MongoDB aggregation pipelines.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/admin/categories"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:border-brand hover:text-brand transition"
          >
            Manage Categories
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/dashboard/admin/sellers"
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark transition"
          >
            Review Sellers
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-border bg-card p-5 shadow-sm hover:border-brand/50 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {card.label}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand group-hover:bg-brand group-hover:text-white transition">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-foreground">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Analytics Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Monthly Order & Revenue Trends */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-brand" />
            <h2 className="font-display text-base font-bold text-foreground">
              Monthly Order & Revenue Trends
            </h2>
          </div>

          {monthlyTrends.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No monthly order data yet.
            </p>
          ) : (
            <div className="space-y-4">
              {monthlyTrends.map((m) => {
                const widthPct = Math.max(
                  6,
                  Math.round((m.revenue / maxMonthlyRevenue) * 100)
                );
                return (
                  <div key={m.month} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-foreground">{m.month}</span>
                      <span className="text-muted-foreground">
                        {m.orders} orders · ৳ {m.revenue.toLocaleString()}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-brand transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Popular Categories */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-5 font-display text-base font-bold text-foreground">
            Popular Categories
          </h2>

          {popularCategories.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No category data yet.
            </p>
          ) : (
            <div className="space-y-4">
              {popularCategories.map((cat) => {
                const widthPct = Math.max(
                  8,
                  Math.round((cat.count / maxCategoryCount) * 100)
                );
                return (
                  <div key={cat.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="capitalize text-foreground">
                        {cat.category}
                      </span>
                      <span className="text-muted-foreground">
                        {cat.count} listings
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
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
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-5 font-display text-base font-bold text-foreground">
            Listing Status Distribution
          </h2>

          {listingStatusDistribution.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No listings yet.
            </p>
          ) : (
            <div className="space-y-4">
              {listingStatusDistribution.map((item) => {
                const widthPct = Math.max(
                  8,
                  Math.round((item.count / maxListingStatusCount) * 100)
                );
                const barColor =
                  statusColors[item.status] || "bg-muted-foreground";
                return (
                  <div key={item.status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="capitalize text-foreground">
                        {item.status}
                      </span>
                      <span className="text-muted-foreground">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Seller Applications Breakdown */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-5 font-display text-base font-bold text-foreground">
            Seller Applications
          </h2>

          {sellerApplicationStats.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No seller applications yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {sellerApplicationStats.map((app) => (
                <div
                  key={app.status}
                  className="rounded-xl border border-border bg-muted/30 p-4 text-center"
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    {app.status}
                  </p>
                  <p className="mt-2 font-display text-2xl font-extrabold text-foreground">
                    {app.count}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}