"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  X,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AdminUser {
  _id: string;
  id?: string;
  name?: string;
  email?: string;
  role?: "user" | "seller" | "admin";
  sellerStatus?: string;
  image?: string;
  phone?: string;
  address?: string;
  isBlocked?: boolean;
  isBanned?: boolean;
  createdAt?: string;
}

interface AdminOrder {
  _id: string;
  buyerId?: string;
  listingTitle?: string;
  price?: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
}

export default function AdminUsersPage() {
  const { data: session, isPending } = useSession();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Selected user for View Orders modal
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isAdmin = userRole === "admin";
  const currentUserId = session?.user?.id;

  const getAuthHeaders = async (includeJson = false): Promise<HeadersInit> => {
    const { data: tokenData } = await authClient.token();
    const token = tokenData?.token;
    return {
      ...(includeJson ? { "Content-Type": "application/json" } : {}),
      ...(currentUserId ? { "x-user-id": currentUserId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const headers = await getAuthHeaders();
      const [usersRes, ordersRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/users`, {
          cache: "no-store",
          credentials: "include",
          headers,
        }),
        fetch(`${API_URL}/api/admin/orders`, {
          cache: "no-store",
          credentials: "include",
          headers,
        }),
      ]);

      if (!usersRes.ok) throw new Error("Failed to load users");
      const usersData = await usersRes.json();
      setUsers(Array.isArray(usersData) ? usersData : []);

      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(Array.isArray(ordersData) ? ordersData : []);
      }

      if (isManual) toast.success("Users list refreshed!");
    } catch {
      toast.error("Failed to load users.");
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
    loadData();
  }, [session?.user, isPending, isAdmin]);

  const getUserId = (u: AdminUser) => String(u.id || u._id);

  const ordersByUser = useMemo(() => {
    const map = new Map<string, AdminOrder[]>();
    for (const o of orders) {
      if (!o.buyerId) continue;
      const key = String(o.buyerId);
      const list = map.get(key) || [];
      list.push(o);
      map.set(key, list);
    }
    return map;
  }, [orders]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === "all" || (u.role || "user") === roleFilter;
      const matchesSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, search, roleFilter]);

  const handleToggleBlock = async (u: AdminUser) => {
    const targetId = getUserId(u);
    const currentlyBlocked = Boolean(u.isBlocked || u.isBanned);
    setBusyId(targetId);

    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/api/admin/users/${targetId}/block`, {
        method: "PATCH",
        credentials: "include",
        headers,
        body: JSON.stringify({ isBlocked: !currentlyBlocked }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to update block status.");
        return;
      }

      setUsers((prev) =>
        prev.map((item) =>
          getUserId(item) === targetId
            ? { ...item, isBlocked: !currentlyBlocked }
            : item
        )
      );
      toast.success(
        !currentlyBlocked ? "User has been blocked." : "User has been unblocked."
      );
    } catch {
      toast.error("Network error while updating user status.");
    } finally {
      setBusyId(null);
    }
  };

  const handlePromoteToSeller = async (u: AdminUser) => {
    const targetId = getUserId(u);
    setBusyId(targetId);

    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/api/admin/users/${targetId}/role`, {
        method: "PATCH",
        credentials: "include",
        headers,
        body: JSON.stringify({ role: "seller" }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to promote user.");
        return;
      }

      setUsers((prev) =>
        prev.map((item) =>
          getUserId(item) === targetId ? { ...item, role: "seller" } : item
        )
      );
      toast.success(`${u.name || "User"} promoted to Seller!`);
    } catch {
      toast.error("Network error while promoting user.");
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[65vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading users...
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
        <p className="mt-1.5 text-sm text-muted-foreground">
          Only administrators can manage platform users.
        </p>
        <Link
          href="/"
          className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const selectedOrders = selectedUser
    ? ordersByUser.get(getUserId(selectedUser)) ||
      ordersByUser.get(String(selectedUser._id)) ||
      []
    : [];

  return (
    <div className="min-h-screen bg-muted/30 py-8 sm:py-10">
      <div className="container-page space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-sm hover:border-brand hover:text-brand transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Dashboard
          </Link>

          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-sm hover:border-brand hover:text-brand disabled:opacity-60 transition"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Hero Header */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
                <Users className="h-3.5 w-3.5" />
                User Management
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Manage Users
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Search accounts, inspect order history, promote buyers to
                sellers, and ban or unblock users.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-background px-5 py-3 text-center shadow-sm shrink-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Total Users
              </p>
              <p className="text-2xl font-extrabold text-brand">
                {users.length}
              </p>
            </div>
          </div>
        </div>

        {/* Search & Role Filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name, email, or phone..."
              className="w-full rounded-2xl border border-border bg-card pl-10 pr-4 py-3 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground shadow-sm focus:border-brand focus:outline-none cursor-pointer"
          >
            <option value="all">All Roles</option>
            <option value="user">Buyers (user)</option>
            <option value="seller">Sellers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Orders</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-16 text-center text-sm text-muted-foreground"
                    >
                      No users found matching your filters.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const uid = getUserId(u);
                    const blocked = Boolean(u.isBlocked || u.isBanned);
                    const userOrders =
                      ordersByUser.get(uid) ||
                      ordersByUser.get(String(u._id)) ||
                      [];
                    const isSelf = uid === currentUserId;

                    return (
                      <tr
                        key={uid}
                        className="hover:bg-muted/20 transition"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand/10 text-xs font-extrabold text-brand">
                              {u.image ? (
                                <img
                                  src={u.image}
                                  alt={u.name || "User"}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                (u.name || "U")[0].toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-bold text-foreground">
                                {u.name || "Unnamed User"}
                                {isSelf && (
                                  <span className="ml-1.5 text-[10px] font-bold text-brand">
                                    (You)
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {u.email || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                              u.role === "admin"
                                ? "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300"
                                : u.role === "seller"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                : "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300"
                            }`}
                          >
                            {u.role || "user"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <button
                            onClick={() => setSelectedUser(u)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-brand hover:text-brand transition"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            {userOrders.length} orders
                          </button>
                        </td>

                        <td className="px-5 py-4">
                          {blocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                              <Ban className="h-3 w-3" />
                              Blocked
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Active
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => setSelectedUser(u)}
                              className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-bold text-foreground hover:border-brand hover:text-brand transition"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Details
                            </button>

                            {u.role === "user" && (
                              <button
                                disabled={busyId === uid}
                                onClick={() => handlePromoteToSeller(u)}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-600/30 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white disabled:opacity-50 transition"
                              >
                                <Store className="h-3.5 w-3.5" />
                                Make Seller
                              </button>
                            )}

                            {u.role !== "admin" && !isSelf && (
                              <button
                                disabled={busyId === uid}
                                onClick={() => handleToggleBlock(u)}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold disabled:opacity-50 transition ${
                                  blocked
                                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                                    : "border border-destructive/30 text-destructive hover:bg-destructive/10"
                                }`}
                              >
                                <Ban className="h-3.5 w-3.5" />
                                {blocked ? "Unblock" : "Block"}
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
      </div>

      {/* User Details & Orders Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-foreground">
                  {selectedUser.name || "User Details"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {selectedUser.email}
                </p>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <p className="text-muted-foreground">Role</p>
                <p className="mt-0.5 font-bold capitalize text-foreground">
                  {selectedUser.role || "user"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <p className="text-muted-foreground">Phone</p>
                <p className="mt-0.5 font-bold text-foreground">
                  {selectedUser.phone || "—"}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Order History ({selectedOrders.length})
              </h3>
              {selectedOrders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                  No orders placed by this user yet.
                </p>
              ) : (
                <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                  {selectedOrders.map((o) => (
                    <div
                      key={o._id}
                      className="flex items-center justify-between rounded-xl border border-border bg-background p-3 text-xs"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="truncate font-bold text-foreground">
                          {o.listingTitle || "Order Item"}
                        </p>
                        <p className="text-[11px] text-muted-foreground capitalize">
                          Status: {o.status || "pending"}
                        </p>
                      </div>
                      <span className="shrink-0 font-extrabold text-brand">
                        ৳ {Number(o.price || 0).toLocaleString("en-BD")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}