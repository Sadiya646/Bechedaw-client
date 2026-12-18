"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  PlusCircle,
  Package,
  CheckCircle2,
  Trash2,
  Eye,
  Loader2,
  MapPin,
  Tag,
  TrendingUp,
  Pencil,
  ShoppingBag,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface SellerListing {
  _id: string;
  title: string;
  price: number;
  category: string;
  condition: string;
  location: string;
  images?: string[];
  status: "active" | "sold" | "deleted";
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function SellerDashboardPage() {
  const { data: session, isPending } = useSession();
  const [listings, setListings] = useState<SellerListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isSeller = userRole === "seller" || userRole === "admin";

  useEffect(() => {
    if (!session?.user?.id || !isSeller) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const fetchMyListings = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/api/seller/listings/${session.user.id}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed to load listings");
        const data: SellerListing[] = await res.json();
        setListings(data);
      } catch {
        toast.error("Could not load your listings.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyListings();
  }, [session?.user?.id, isPending, isSeller]);

  const handleToggleStatus = async (item: SellerListing) => {
    if (!session?.user?.id) return;
    const newStatus = item.status === "sold" ? "active" : "sold";
    setActionId(item._id);
    try {
      const res = await fetch(`${API_URL}/api/listings/${item._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          sellerId: session.user.id,
          userRole,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to update status.");
        return;
      }

      setListings((prev) =>
        prev.map((l) => (l._id === item._id ? { ...l, status: newStatus } : l))
      );
      toast.success(
        newStatus === "sold" ? "Marked as Sold!" : "Listing reactivated!"
      );
    } catch {
      toast.error("Failed to update status.");
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionId(id);
    try {
      const res = await fetch(`${API_URL}/api/listings/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Delete failed");

      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success("Ad deleted successfully.");
    } catch {
      toast.error("Failed to delete ad.");
    } finally {
      setActionId(null);
    }
  };

  const activeCount = listings.filter((l) => l.status !== "sold").length;
  const soldCount = listings.filter((l) => l.status === "sold").length;
  const totalValue = listings.reduce((sum, l) => sum + Number(l.price || 0), 0);

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-brand" />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Please login to access Seller Dashboard
        </h1>
        <Link
          href="/login"
          className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Go to Login
        </Link>
      </div>
    );
  }

  if (!isSeller) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Seller Access Only
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only approved sellers can access the Seller Dashboard and manage ads.
        </p>
        <Link
          href="/become-seller"
          className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Become a Seller
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
            Seller Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Welcome back,{" "}
            <span className="font-semibold text-foreground">
              {session.user.name}
            </span>
            . Manage your ads below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/dashboard/seller/orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand bg-background px-4 py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-white transition"
          >
            <ShoppingBag className="h-4 w-4" />
            Received Orders
          </Link>

          <Link
            href="/dashboard/seller/listings/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-dark transition"
          >
            <PlusCircle className="h-4 w-4" />
            Post New Ad
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Active Ads
            </span>
            <Package className="h-5 w-5 text-brand" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-foreground">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Sold Items
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-foreground">
            {soldCount}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Total Listed Value
            </span>
            <TrendingUp className="h-5 w-5 text-brand" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-brand">
            ৳ {totalValue.toLocaleString("en-BD")}
          </p>
        </div>
      </div>

      {/* My Listings List */}
      <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
        <div className="border-b border-border px-6 py-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-foreground">
            My Listings ({listings.length})
          </h2>
        </div>

        {listings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <Tag className="h-10 w-10 text-muted-foreground opacity-50" />
            <h3 className="mt-3 text-base font-bold text-foreground">
              You haven't posted any ads yet
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Start selling your pre-owned items on Bechedaw today.
            </p>
            <Link
              href="/dashboard/seller/listings/create"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              <PlusCircle className="h-4 w-4" />
              Post Your First Ad
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {listings.map((item) => {
              const isSold = item.status === "sold";
              const isBusy = actionId === item._id;

              return (
                <div
                  key={item._id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-muted/30 transition"
                >
                  {/* Left: Thumbnail + Info */}
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-muted border border-border">
                      {item.images?.[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <Package className="h-6 w-6 opacity-40" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-bold text-foreground">
                          {item.title}
                        </h3>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            isSold
                              ? "bg-muted text-muted-foreground"
                              : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                          }`}
                        >
                          {isSold ? "Sold" : "Active"}
                        </span>
                      </div>

                      <p className="mt-0.5 text-sm font-extrabold text-brand">
                        ৳ {Number(item.price || 0).toLocaleString("en-BD")}
                      </p>

                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {item.location} · {item.condition}
                      </p>
                    </div>
                  </div>

                  {/* Right: Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href={`/listings/${item._id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand transition"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Link>

                    <Link
                      href={`/dashboard/seller/listings/${item._id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand hover:text-brand transition"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>

                    <button
                      disabled={isBusy}
                      onClick={() => handleToggleStatus(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-600 hover:text-emerald-600 disabled:opacity-50 transition"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isSold ? "Mark Active" : "Mark Sold"}
                    </button>

                    <AlertDialog>
                      <AlertDialogTrigger
                        disabled={isBusy}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </AlertDialogTrigger>

                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>
                            Are you absolutely sure?
                          </AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete{" "}
                            <strong>{item.title}</strong>. This action cannot be
                            undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>

                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(item._id)}
                            className="bg-destructive text-white hover:bg-destructive/90"
                          >
                            Yes, Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}