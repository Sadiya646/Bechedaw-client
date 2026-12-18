"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  CheckCircle2,
  Loader2,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Users,
  XCircle,
  Clock,
  Eye,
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
}

interface AdminListing {
  _id: string;
  title: string;
  price: number;
  sellerName?: string;
  status: string;
  images?: string[];
}

export default function AdminDashboardPage() {
  const { data: session, isPending } = useSession();

  const [tab, setTab] = useState<"applications" | "users" | "listings">(
    "applications"
  );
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
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isAdmin = userRole === "admin";

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, appsRes, usersRes, listingsRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/stats`, { cache: "no-store" }),
        fetch(`${API_URL}/api/admin/seller-applications`, { cache: "no-store" }),
        fetch(`${API_URL}/api/admin/users`, { cache: "no-store" }),
        fetch(`${API_URL}/api/listings`, { cache: "no-store" }),
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (appsRes.ok) setApplications(await appsRes.json());
      if (usersRes.ok) setUsers(await usersRes.json());
      if (listingsRes.ok) setListings(await listingsRes.json());
    } catch {
      toast.error("Failed to load admin dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!session?.user || !isAdmin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }
    loadAllData();
  }, [session?.user, isPending, isAdmin]);

  const handleApplicationAction = async (
    appId: string,
    status: "approved" | "rejected"
  ) => {
    setBusyId(appId);
    try {
      const res = await fetch(
        `${API_URL}/api/admin/seller-applications/${appId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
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
      loadAllData();
    } catch {
      toast.error("Network error.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    setBusyId(userId);
    try {
      const res = await fetch(`${API_URL}/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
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

  const handleDeleteListing = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`${API_URL}/api/listings/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed");
      setListings((prev) => prev.filter((l) => l._id !== id));
      setStats((s) => ({ ...s, totalListings: Math.max(0, s.totalListings - 1) }));
      toast.success("Listing removed.");
    } catch {
      toast.error("Failed to delete listing.");
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-brand" />
      </div>
    );
  }

  if (!session?.user || !isAdmin) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <ShieldCheck className="h-12 w-12 text-destructive opacity-70" />
        <h1 className="mt-3 font-display text-2xl font-bold text-foreground">
          Admin Access Only
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          You need administrator privileges to view this page.
        </p>
        <Link
          href="/"
          className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="mb-8">
        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl flex items-center gap-2.5">
          <ShieldCheck className="h-7 w-7 text-brand" />
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage seller applications, users, and marketplace listings.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              Users
            </span>
            <Users className="h-4 w-4 text-brand" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{stats.totalUsers}</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              Sellers
            </span>
            <Store className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{stats.totalSellers}</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              Listings
            </span>
            <Package className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{stats.totalListings}</p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              Orders
            </span>
            <ShoppingBag className="h-4 w-4 text-violet-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold">{stats.totalOrders}</p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-amber-800 dark:text-amber-300">
              Pending Apps
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-amber-700 dark:text-amber-300">
            {stats.pendingApps}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          {
            id: "applications",
            label: `Seller Applications (${applications.length})`,
          },
          { id: "users", label: `All Users (${users.length})` },
          { id: "listings", label: `All Listings (${listings.length})` },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() =>
              setTab(item.id as "applications" | "users" | "listings")
            }
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              tab === item.id
                ? "bg-brand text-white"
                : "bg-muted text-foreground hover:bg-muted/80"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Seller Applications */}
      {tab === "applications" && (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card py-16 text-center text-sm text-muted-foreground">
              No seller applications submitted yet.
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app._id}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:flex-row md:items-center md:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-foreground">{app.shopName}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        app.status === "approved"
                          ? "bg-emerald-100 text-emerald-700"
                          : app.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    <strong>Applicant:</strong> {app.userName} ({app.userEmail})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <strong>Phone:</strong> {app.phone} ·{" "}
                    <strong>Address:</strong> {app.address}
                  </p>
                  {app.bio && (
                    <p className="text-xs text-foreground/80 pt-1">{app.bio}</p>
                  )}
                </div>

                {app.status === "pending" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      disabled={busyId === app._id}
                      onClick={() =>
                        handleApplicationAction(app._id, "approved")
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      disabled={busyId === app._id}
                      onClick={() =>
                        handleApplicationAction(app._id, "rejected")
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/40 px-3.5 py-2 text-xs font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50"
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
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5 text-right">Change Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => {
                const uid = u._id || u.id || "";
                const role = u.role || "user";
                return (
                  <tr key={uid} className="hover:bg-muted/20">
                    <td className="px-5 py-3.5 font-semibold">{u.name}</td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {u.email}
                    </td>
                    <td className="px-5 py-3.5 capitalize font-medium">
                      {role}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <select
                        disabled={busyId === uid}
                        value={role}
                        onChange={(e) => handleRoleChange(uid, e.target.value)}
                        className="rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="user">user</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: All Listings */}
      {tab === "listings" && (
        <div className="space-y-3">
          {listings.map((item) => (
            <div
              key={item._id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <h3 className="truncate font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  ৳ {Number(item.price || 0).toLocaleString("en-BD")} · Seller:{" "}
                  {item.sellerName || "Seller"} · Status: {item.status}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={`/listings/${item._id}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:border-brand"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Link>
                <button
                  disabled={busyId === item._id}
                  onClick={() => handleDeleteListing(item._id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}