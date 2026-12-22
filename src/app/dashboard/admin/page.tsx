"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  Ban,
  BarChart3,
  CheckCircle2,
  Clock,
  Eye,
  FolderKanban,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalListings: number;
  totalOrders: number;
  pendingApps: number;
}

interface SellerApp {
  _id: string;
  userId: string;
  userName: string;
  userEmail: string;
  shopName: string;
  phone: string;
  address: string;
  nid?: string;
  bio?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

interface AdminUser {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role?: string;
  sellerStatus?: string;
  isBlocked?: boolean;
}

interface AdminListing {
  _id: string;
  title: string;
  price: number;
  sellerName?: string;
  status: string;
  images?: string[];
  category?: string;
}

interface AdminOrder {
  _id: string;
  listingId?: string;
  listingTitle?: string;
  listingImage?: string;
  price: number;
  buyerName?: string;
  buyerPhone?: string;
  sellerName?: string;
  shippingAddress?: string;
  paymentMethod?: string;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  createdAt?: string;
}

const getInitials = (name?: string) => {
  if (!name) return "U";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export default function AdminDashboardPage() {
  const { data: session, isPending } = useSession();

  const [tab, setTab] = useState<
    "applications" | "users" | "listings" | "orders"
  >("applications");
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalSellers: 0,
    totalListings: 0,
    totalOrders: 0,
    pendingApps: 0,
  });
  const [applications, setApplications] = useState<SellerApp[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isAdmin = userRole === "admin";
  const userId = session?.user?.id;

  const getAuthHeaders = async (includeJson = false): Promise<HeadersInit> => {
    const { data: tokenData } = await authClient.token();
    const token = tokenData?.token;
    return {
      ...(includeJson ? { "Content-Type": "application/json" } : {}),
      ...(userId ? { "x-user-id": userId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadAllData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const headers = await getAuthHeaders();

      const [statsRes, appsRes, usersRes, listingsRes, ordersRes] =
        await Promise.all([
          fetch(`${API_URL}/api/admin/stats`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
          fetch(`${API_URL}/api/admin/seller-applications`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
          fetch(`${API_URL}/api/admin/users`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
          fetch(`${API_URL}/api/listings`, { cache: "no-store" }),
          fetch(`${API_URL}/api/admin/orders`, {
            cache: "no-store",
            credentials: "include",
            headers,
          }),
        ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(
          Array.isArray(appsData) ? appsData : appsData.applications || []
        );
      } else {
        setApplications([]);
      }

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(Array.isArray(usersData) ? usersData : usersData.users || []);
      } else {
        setUsers([]);
      }

      if (listingsRes.ok) {
        const listingsData = await listingsRes.json();
        const listArray = Array.isArray(listingsData)
          ? listingsData
          : listingsData.items ||
            listingsData.listings ||
            listingsData.data ||
            [];
        setListings(listArray);
      } else {
        setListings([]);
      }

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(
          Array.isArray(ordersData) ? ordersData : ordersData.orders || []
        );
      } else {
        setOrders([]);
      }

      if (isManual) toast.success("Dashboard refreshed!");
    } catch {
      toast.error("Failed to load admin dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!session?.user || !isAdmin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }
    loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user, isPending, isAdmin]);

  const filteredApplications = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter(
      (a) =>
        a.shopName?.toLowerCase().includes(q) ||
        a.userName?.toLowerCase().includes(q) ||
        a.userEmail?.toLowerCase().includes(q) ||
        a.phone?.toLowerCase().includes(q)
    );
  }, [applications, search]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        (u.role || "user").toLowerCase().includes(q)
    );
  }, [users, search]);

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return listings;
    return listings.filter(
      (l) =>
        l.title?.toLowerCase().includes(q) ||
        l.sellerName?.toLowerCase().includes(q) ||
        l.status?.toLowerCase().includes(q)
    );
  }, [listings, search]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.listingTitle?.toLowerCase().includes(q) ||
        o.buyerName?.toLowerCase().includes(q) ||
        o.buyerPhone?.toLowerCase().includes(q) ||
        o.sellerName?.toLowerCase().includes(q) ||
        o.status?.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const handleApplicationAction = async (
    appId: string,
    status: "approved" | "rejected"
  ) => {
    setBusyId(appId);
    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(
        `${API_URL}/api/admin/seller-applications/${appId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers,
          body: JSON.stringify({ status, userRole }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Action failed.");
        return;
      }

      toast.success(
        status === "approved"
          ? "Seller approved! User role updated to seller."
          : "Application rejected."
      );
      loadAllData(true);
    } catch {
      toast.error("Network error.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    setBusyId(userId);
    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/api/admin/users/${userId}/role`, {
        method: "PATCH",
        credentials: "include",
        headers,
        body: JSON.stringify({ role: newRole, adminRole: userRole }),
      });

      if (!res.ok) {
        toast.error("Failed to update role.");
        return;
      }

      toast.success(`Role updated to ${newRole}!`);
      setUsers((prev) =>
        prev.map((u) =>
          (u._id || u.id) === userId ? { ...u, role: newRole } : u
        )
      );
    } catch {
      toast.error("Network error.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleBlock = async (userId: string, currentBlocked: boolean) => {
    setBusyId(userId);
    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/api/admin/users/${userId}/block`, {
        method: "PATCH",
        credentials: "include",
        headers,
        body: JSON.stringify({
          isBlocked: !currentBlocked,
          adminRole: userRole,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to update block status.");
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          (u._id || u.id) === userId ? { ...u, isBlocked: !currentBlocked } : u
        )
      );
      toast.success(
        !currentBlocked ? "User blocked successfully." : "User unblocked."
      );
    } catch {
      toast.error("Network error.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteListing = async (id: string) => {
    setBusyId(id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_URL}/api/listings/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers,
      });
      if (!res.ok) throw new Error("Failed");
      setListings((prev) => prev.filter((l) => l._id !== id));
      setStats((s) => ({
        ...s,
        totalListings: Math.max(0, s.totalListings - 1),
      }));
      toast.success("Listing removed.");
    } catch {
      toast.error("Failed to delete listing.");
    } finally {
      setBusyId(null);
    }
  };

  const handleOrderStatus = async (
    orderId: string,
    newStatus: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
  ) => {
    setBusyId(orderId);
    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        credentials: "include",
        headers,
        body: JSON.stringify({ status: newStatus, adminRole: userRole }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to update order status.");
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
      toast.success(
        newStatus === "cancelled"
          ? "Order cancelled."
          : `Order marked as ${newStatus}.`
      );
    } catch {
      toast.error("Network error.");
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[65vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading Admin Control Center...
        </p>
      </div>
    );
  }

  if (!session?.user || !isAdmin) {
    return (
      <div className="container-page flex min-h-[65vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-foreground">
          Admin Access Only
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
          You need administrator privileges to access the LoopMart control
          panel.
        </p>
        <Link
          href="/"
          className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark transition"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-brand bg-brand/10",
    },
    {
      label: "Verified Sellers",
      value: stats.totalSellers,
      icon: Store,
      color: "text-emerald-600 bg-emerald-500/10",
    },
    {
      label: "Active Listings",
      value: stats.totalListings,
      icon: Package,
      color: "text-sky-600 bg-sky-500/10",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "text-violet-600 bg-violet-500/10",
    },
    {
      label: "Pending Apps",
      value: stats.pendingApps,
      icon: Clock,
      color: "text-amber-600 bg-amber-500/15",
      highlight: stats.pendingApps > 0,
    },
  ];

  const getOrderBadgeClass = (status: AdminOrder["status"]) => {
    if (status === "delivered") {
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
    }
    if (status === "shipped" || status === "confirmed") {
      return "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300";
    }
    if (status === "cancelled") {
      return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
    }
    return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
  };

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container-page space-y-8">
        {/* Hero Header */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-r from-card via-card to-brand/5 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
                <ShieldCheck className="h-3.5 w-3.5" />
                Control Center
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Admin Dashboard
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Approve seller applications, manage user roles, block accounts,
                monitor orders, and moderate listings in one sleek hub.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/dashboard/admin/analytics"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#166534] to-[#15803d] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition"
              >
                <BarChart3 className="h-4 w-4" />
                Analytics & Charts
              </Link>

              <Link
                href="/dashboard/admin/categories"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-dark transition"
              >
                <FolderKanban className="h-4 w-4" />
                Manage Categories
              </Link>

              <button
                onClick={() => loadAllData(true)}
                disabled={refreshing}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-xs font-bold text-foreground shadow-sm hover:border-brand hover:text-brand disabled:opacity-60 transition"
              >
                <RefreshCw
                  className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                />
                {refreshing ? "Refreshing..." : "Refresh Data"}
              </button>
            </div>
          </div>
        </div>

        {/* KPI Stats Grid */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`group rounded-2xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  card.highlight
                    ? "border-amber-300 dark:border-amber-700/60"
                    : "border-border"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {card.label}
                  </span>
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-3 text-3xl font-extrabold tracking-tight text-foreground">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Controls Bar: Segmented Tabs + Search */}
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-3 shadow-sm xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-muted/60 p-1">
            {[
              {
                id: "applications",
                label: "Seller Apps",
                count: applications.length,
                icon: Store,
              },
              {
                id: "users",
                label: "Users",
                count: users.length,
                icon: Users,
              },
              {
                id: "listings",
                label: "Listings",
                count: listings.length,
                icon: Package,
              },
              {
                id: "orders",
                label: "Orders",
                count: orders.length,
                icon: ShoppingBag,
              },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setTab(
                      item.id as
                        | "applications"
                        | "users"
                        | "listings"
                        | "orders"
                    );
                    setSearch("");
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${active ? "text-brand" : ""}`}
                  />
                  {item.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      active
                        ? "bg-brand/10 text-brand"
                        : "bg-background text-muted-foreground"
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full xl:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${tab}...`}
              className="w-full rounded-xl border border-input bg-background pl-9 pr-3.5 py-2 text-xs focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
            />
          </div>
        </div>

        {/* TAB 1: Seller Applications */}
        {tab === "applications" && (
          <div className="space-y-4">
            {filteredApplications.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
                <Store className="h-10 w-10 text-muted-foreground opacity-40" />
                <p className="mt-3 text-sm font-semibold text-foreground">
                  No seller applications found
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  New applications from buyers will appear here for review.
                </p>
              </div>
            ) : (
              filteredApplications.map((app) => (
                <div
                  key={app._id}
                  className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-brand/40 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-sm font-extrabold text-brand">
                      {getInitials(app.shopName)}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-foreground">
                          {app.shopName}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            app.status === "approved"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                              : app.status === "rejected"
                              ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1 font-medium text-foreground/80">
                          <Mail className="h-3.5 w-3.5" />
                          {app.userName} ({app.userEmail})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" />
                          {app.phone}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {app.address}
                        </span>
                      </div>

                      {app.bio && (
                        <p className="rounded-xl bg-muted/50 px-3 py-2 text-xs text-foreground/80">
                          {app.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  {app.status === "pending" && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        disabled={busyId === app._id}
                        onClick={() =>
                          handleApplicationAction(app._id, "approved")
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        disabled={busyId === app._id}
                        onClick={() =>
                          handleApplicationAction(app._id, "rejected")
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/40 bg-background px-4 py-2 text-xs font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50 transition"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 2: All Users */}
        {tab === "users" && (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Current Role</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-6 py-12 text-center text-xs text-muted-foreground"
                      >
                        No users match your search.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const uid = u._id || u.id || "";
                      const role = u.role || "user";
                      return (
                        <tr
                          key={uid}
                          className="hover:bg-muted/30 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-extrabold text-brand">
                                {getInitials(u.name)}
                              </div>
                              <span className="font-semibold text-foreground">
                                {u.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-muted-foreground">
                            {u.email}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                  role === "admin"
                                    ? "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300"
                                    : role === "seller"
                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                    : "bg-muted text-muted-foreground"
                                }`}
                              >
                                {role}
                              </span>
                              {u.isBlocked && (
                                <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-700 dark:bg-red-900/40 dark:text-red-300">
                                  Blocked
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <select
                                disabled={busyId === uid || role === "admin"}
                                value={role}
                                onChange={(e) =>
                                  handleRoleChange(uid, e.target.value)
                                }
                                className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-semibold text-foreground focus:border-brand focus:outline-none cursor-pointer disabled:opacity-50"
                              >
                                <option value="user">user</option>
                                <option value="seller">seller</option>
                                <option value="admin">admin</option>
                              </select>

                              {role !== "admin" && (
                                <button
                                  disabled={busyId === uid}
                                  onClick={() =>
                                    handleToggleBlock(uid, Boolean(u.isBlocked))
                                  }
                                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
                                    u.isBlocked
                                      ? "border border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                                      : "border border-destructive/40 bg-background text-destructive hover:bg-destructive/10"
                                  }`}
                                >
                                  <Ban className="h-3.5 w-3.5" />
                                  {u.isBlocked ? "Unblock" : "Block"}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: All Listings */}
        {tab === "listings" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredListings.length === 0 ? (
              <div className="md:col-span-2 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
                <Package className="h-10 w-10 text-muted-foreground opacity-40" />
                <p className="mt-3 text-sm font-semibold text-foreground">
                  No listings found
                </p>
              </div>
            ) : (
              filteredListings.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition hover:border-brand/40"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                      {item.images?.[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <Package className="h-5 w-5 opacity-40" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="text-sm font-extrabold text-brand">
                        ৳ {Number(item.price || 0).toLocaleString("en-BD")}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span className="truncate">
                          {item.sellerName || "Seller"}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            item.status === "sold"
                              ? "bg-red-100 text-red-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {item.status || "active"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 shrink-0">
                    <Link
                      href={`/listings/${item._id}`}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-[11px] font-bold text-foreground hover:border-brand hover:text-brand transition"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>
                    <button
                      disabled={busyId === item._id}
                      onClick={() => handleDeleteListing(item._id)}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-destructive/40 bg-background px-3 py-1.5 text-[11px] font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 4: All Orders */}
        {tab === "orders" && (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-muted/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-6 py-4">Product</th>
                    <th className="px-6 py-4">Buyer</th>
                    <th className="px-6 py-4">Seller</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-xs text-muted-foreground"
                      >
                        No orders found.
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((order) => (
                      <tr
                        key={order._id}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3 min-w-[180px]">
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                              {order.listingImage ? (
                                <img
                                  src={order.listingImage}
                                  alt={order.listingTitle || "Order"}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                  <ShoppingBag className="h-4 w-4 opacity-40" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-foreground max-w-[180px]">
                                {order.listingTitle || "Untitled Product"}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {order.paymentMethod || "Cash on Delivery"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <p className="text-xs font-semibold text-foreground">
                            {order.buyerName || "Buyer"}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {order.buyerPhone || "No phone"}
                          </p>
                        </td>

                        <td className="px-6 py-4 text-xs text-muted-foreground">
                          {order.sellerName || "Seller"}
                        </td>

                        <td className="px-6 py-4 text-xs font-extrabold text-brand whitespace-nowrap">
                          ৳ {Number(order.price || 0).toLocaleString("en-BD")}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${getOrderBadgeClass(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <select
                              disabled={busyId === order._id}
                              value={order.status}
                              onChange={(e) =>
                                handleOrderStatus(
                                  order._id,
                                  e.target.value as AdminOrder["status"]
                                )
                              }
                              className="rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground focus:border-brand focus:outline-none cursor-pointer disabled:opacity-50"
                            >
                              <option value="pending">pending</option>
                              <option value="confirmed">confirmed</option>
                              <option value="shipped">shipped</option>
                              <option value="delivered">delivered</option>
                              <option value="cancelled">cancelled</option>
                            </select>

                            {order.status !== "cancelled" &&
                              order.status !== "delivered" && (
                                <button
                                  disabled={busyId === order._id}
                                  onClick={() =>
                                    handleOrderStatus(order._id, "cancelled")
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 bg-background px-2.5 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50 transition"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Cancel
                                </button>
                              )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}