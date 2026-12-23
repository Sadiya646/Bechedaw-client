"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  MapPin,
  Save,
} from "lucide-react";

const CONDITIONS = [
  { value: "New", label: "Brand New", desc: "Unused, sealed box" },
  { value: "Used - Like New", label: "Like New", desc: "No scratches or flaws" },
  { value: "Used - Good", label: "Good", desc: "Lightly used, works great" },
  { value: "Used - Fair", label: "Fair", desc: "Visible wear, functional" },
];

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface EditableListing {
  _id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  description: string;
  sellerId: string;
}

function EditListingContent() {
  const params = useParams();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const id = params?.id as string;

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("Used - Like New");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isSeller = userRole === "seller" || userRole === "admin";

  const getAuthHeaders = async (includeJson = false): Promise<HeadersInit> => {
    const { data: tokenData } = await authClient.token();
    const token = tokenData?.token;
    return {
      ...(includeJson ? { "Content-Type": "application/json" } : {}),
      ...(session?.user?.id ? { "x-user-id": session.user.id } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    if (!id || isPending) return;

    if (!session?.user || !isSeller) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false);
      return;
    }

    const fetchListing = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/listings/${id}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Not found");
        const data: EditableListing = await res.json();

        // Owner check (admin can edit any listing)
        if (
          userRole !== "admin" &&
          data.sellerId &&
          data.sellerId !== session.user.id
        ) {
          toast.error("You can only edit your own listings.");
          router.push("/dashboard/seller");
          return;
        }

        setTitle(data.title || "");
        setPrice(String(data.price || ""));
        setCondition(data.condition || "Used - Like New");
        setLocation(data.location || "");
        setDescription(data.description || "");
      } catch {
        toast.error("Failed to load listing details.");
        router.push("/dashboard/seller");
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id, router, isPending, session?.user, isSeller, userRole]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please login first.");
      router.push("/login");
      return;
    }

    if (!isSeller) {
      toast.error("Only approved sellers can edit listings.");
      router.push("/become-seller");
      return;
    }

    if (!title.trim() || !price || !description.trim()) {
      toast.error("Please fill in title, price, and description.");
      return;
    }

    setSaving(true);
    try {
      const headers = await getAuthHeaders(true);
      const res = await fetch(`${API_URL}/api/listings/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers,
        body: JSON.stringify({
          title: title.trim(),
          price: Number(price),
          condition,
          location: location.trim(),
          description: description.trim(),
          sellerId: session.user.id,
          userRole,
        }),
      });

      if (!res.ok) {
        const data: { error?: string } = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to update ad.");
        return;
      }

      toast.success("Ad updated successfully!");
      router.push("/dashboard/seller");
      router.refresh();
    } catch {
      toast.error("Network error. Make sure backend server is running.");
    } finally {
      setSaving(false);
    }
  };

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
          Please login to edit listings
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
          Only approved sellers can edit listings on LoopMart.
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
    <div className="min-h-screen bg-muted/30 py-8 sm:py-10">
      <div className="container-page max-w-3xl">
        <Link
          href="/dashboard/seller"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Seller Dashboard
        </Link>

        <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground mb-6">
          Edit Listing
        </h1>

        <form
          onSubmit={handleUpdate}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5"
        >
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-foreground">
              Ad Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-foreground">
                Price (BDT) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-brand">
                  ৳
                </span>
                <input
                  type="number"
                  required
                  min="1"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background pl-8 pr-4 py-3 text-sm text-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-foreground">
                Location *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm text-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>
          </div>

          {/* Condition */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-foreground">
              Item Condition *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {CONDITIONS.map((cond) => {
                const active = condition === cond.value;
                return (
                  <button
                    type="button"
                    key={cond.value}
                    onClick={() => setCondition(cond.value)}
                    className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                      active
                        ? "border-brand bg-brand/10 ring-1 ring-brand"
                        : "border-border bg-background hover:border-brand/40"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-sm font-bold text-foreground">
                        {cond.label}
                      </span>
                      {active && <CheckCircle2 className="h-4 w-4 text-brand" />}
                    </div>
                    <span className="mt-0.5 text-xs text-muted-foreground">
                      {cond.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-foreground">
              Description *
            </label>
            <textarea
              required
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-brand-dark disabled:opacity-60 transition"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Changes...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
            <Link
              href="/dashboard/seller"
              className="rounded-xl border border-border bg-background px-5 py-3.5 text-sm font-semibold text-foreground hover:bg-muted transition"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function EditListingPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-brand" />
        </div>
      }
    >
      <EditListingContent />
    </Suspense>
  );
}