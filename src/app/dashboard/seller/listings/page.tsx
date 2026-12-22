"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Calendar,
  Eye,
  Loader2,
  Package,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  ExternalLink,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface SellerListing {
  _id: string;
  title: string;
  price: number;
  category?: string;
  condition?: string;
  location?: string;
  status: string;
  views?: number;
  images?: string[];
  createdAt?: string;
}

const TABS = ["all", "active", "approved", "pending", "sold", "rejected"];

const statusBadge = (status: string) => {
  const s = (status || "").toLowerCase();
  if (s === "active" || s === "approved")
    return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30";
  if (s === "pending")
    return "bg-amber-500/15 text-amber-800 border-amber-500/30";
  if (s === "sold")
    return "bg-sky-500/15 text-sky-700 border-sky-500/30";
  return "bg-rose-500/15 text-rose-700 border-rose-500/30";
};

export default function SellerListingsPage() {
  const { data: session, isPending } = useSession();
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  const sellerId = session?.user?.id;

  const getAuthHeaders = async (): Promise<HeadersInit> => {
    const { data: tokenData } = await authClient.token();
    const token = tokenData?.token;
    return {
      ...(sellerId ? { "x-user-id": sellerId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    if (!sellerId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const loadListings = async () => {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch(`${API_URL}/api/seller/listings/${sellerId}`, {
          cache: "no-store",
          credentials: "include",
          headers,
        });
        if (!res.ok) throw new Error("Failed to load listings");
        const data = await res.json();
        setListings(Array.isArray(data) ? data : []);
      } catch {
        toast.error("Failed to load your listings.");
        setListings([]);
      } finally {
        setLoading(false);
      }
    };

    loadListings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerId, isPending]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this listing?")) return;
    setBusyId(id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_URL}/api/listings/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers,
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "Delete failed");
      }
      setListings((prev) => prev.filter((item) => item._id !== id));
      toast.success("Listing deleted successfully.");
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Could not delete listing.");
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading your listings...
        </p>
      </div>
    );
  }

  const filtered = listings.filter((item) => {
    const matchTab =
      activeTab === "all" || (item.status || "").toLowerCase() === activeTab;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q);
    return matchTab && matchSearch;
  });

  return (
    <div className="container-page max-w-6xl py-8 space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-emerald-400/15 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/dashboard/seller"
              className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100 hover:bg-white/20 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Seller Dashboard
            </Link>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl flex items-center gap-2">
              My Listings ({listings.length})
              
            </h1>
            <p className="mt-1 text-sm text-emerald-100/80">
              Manage your posted products, track views, and update inventory status.
            </p>
          </div>

          <Link
            href="/dashboard/seller/listings/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-400 transition shrink-0"
          >
            <PlusCircle className="h-4 w-4" />
            Post New Ad
          </Link>
        </div>
      </div>

      {/* Filter Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition cursor-pointer ${
                activeTab === tab
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-border bg-card text-muted-foreground hover:border-emerald-500 hover:text-emerald-600"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, category, location..."
            className="w-full rounded-xl border border-input bg-card pl-9 pr-3 py-2 text-xs focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <Package className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-base font-extrabold text-foreground">
            {listings.length === 0
              ? "No listings posted yet"
              : "No matching listings found"}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Create your first product ad to start selling on LoopMart.
          </p>
          <Link
            href="/dashboard/seller/listings/create"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
          >
            <PlusCircle className="h-4 w-4" /> Post New Ad
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:border-emerald-500/40 hover:shadow-md"
            >
              {/* Image */}
              <div className="relative h-44 w-full overflow-hidden bg-muted">
                {item.images?.[0] ? (
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <Package className="h-8 w-8 opacity-40" />
                  </div>
                )}
                <span
                  className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase backdrop-blur-sm ${statusBadge(
                    item.status
                  )}`}
                >
                  {item.status}
                </span>
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {item.category || "Marketplace"}
                </p>
                <h3 className="mt-0.5 truncate font-display text-base font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1 text-lg font-extrabold text-emerald-600">
                  ৳ {Number(item.price || 0).toLocaleString("en-BD")}
                </p>

                <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground border-t border-border pt-3">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5 text-emerald-600" />
                    {item.views ?? 0} views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-amber-500" />
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString("en-BD")
                      : "—"}
                  </span>
                </div>

                {/* Actions */}
                <div className="mt-3 flex items-center gap-2">
                  <Link
                    href={`/listings/${item._id}`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-border px-2.5 py-2 text-xs font-bold text-foreground hover:border-emerald-500 hover:text-emerald-600 transition"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View
                  </Link>
                  <Link
                    href={`/dashboard/seller/listings/${item._id}/edit`}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-emerald-600/10 px-2.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white transition"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    disabled={busyId === item._id}
                    onClick={() => handleDelete(item._id)}
                    className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-50 transition cursor-pointer"
                    aria-label="Delete listing"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}