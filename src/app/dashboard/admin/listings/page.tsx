"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Star,
  Trash2,
  Loader2,
  Package,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AdminListing {
  _id: string;
  title: string;
  price: number;
  sellerName?: string;
  category?: string;
  status: string;
  isFeatured?: boolean;
  images?: string[];
}

export default function AdminListingsPage() {
  const { data: session } = useSession();
  const [listings, setListings] = useState<AdminListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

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

  const loadListings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/listings?includeAll=true&limit=100`, {
        cache: "no-store",
      });
      const data = await res.json();
      const arr = Array.isArray(data) ? data : data.items || data.listings || [];
      setListings(arr);
    } catch {
      toast.error("Failed to load listings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadListings();
  }, []);

  const updateListing = async (
    id: string,
    payload: { status?: string; isFeatured?: boolean }
  ) => {
    if (!userId) return;
    setBusyId(id);
    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/api/admin/listings/${id}/status`, {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed");
      setListings((prev) =>
        prev.map((l) => (l._id === id ? { ...l, ...payload } : l))
      );
      toast.success("Listing updated!");
    } catch {
      toast.error("Failed to update listing.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!userId) return;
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
      toast.success("Listing deleted.");
    } catch {
      toast.error("Failed to delete listing.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="container-page py-8 space-y-6">
      <div>
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-brand transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Admin Dashboard
        </Link>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Manage & Approve Listings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Approve pending listings, feature top items, or remove policy violations.
        </p>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      ) : listings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
          <Package className="h-10 w-10 text-muted-foreground opacity-40" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            No listings found
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {listings.map((item) => (
            <div
              key={item._id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-start gap-4">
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
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-bold text-foreground">
                      {item.title}
                    </h3>
                    {item.isFeatured && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-600">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold text-brand">
                    ৳ {Number(item.price || 0).toLocaleString("en-BD")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Seller: {item.sellerName || "Seller"} · Status:{" "}
                    <span className="font-bold uppercase text-foreground">
                      {item.status}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                {item.status !== "approved" && item.status !== "active" && (
                  <button
                    disabled={busyId === item._id}
                    onClick={() => updateListing(item._id, { status: "approved" })}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}
                {item.status !== "rejected" && (
                  <button
                    disabled={busyId === item._id}
                    onClick={() => updateListing(item._id, { status: "rejected" })}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-400 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-50 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}
                <button
                  disabled={busyId === item._id}
                  onClick={() =>
                    updateListing(item._id, { isFeatured: !item.isFeatured })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-bold text-foreground hover:border-brand disabled:opacity-50"
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      item.isFeatured ? "fill-amber-400 text-amber-400" : ""
                    }`}
                  />
                  {item.isFeatured ? "Unfeature" : "Feature"}
                </button>
                <button
                  disabled={busyId === item._id}
                  onClick={() => handleDelete(item._id)}
                  className="ml-auto inline-flex items-center gap-1 rounded-lg border border-destructive/40 px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50"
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