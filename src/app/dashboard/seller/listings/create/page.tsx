"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Tag,
  Image as ImageIcon,
  CheckCircle2,
  ShieldCheck,
  Eye,
  Clock,
  XCircle,
} from "lucide-react";
import { mockCategories } from "@/lib/mock-data";

interface CategoryOption {
  _id: string;
  name: string;
  slug?: string;
  icon?: string;
}

const CONDITIONS = [
  { value: "New", label: "Brand New", desc: "Unused, sealed box" },
  { value: "Used - Like New", label: "Like New", desc: "No scratches or flaws" },
  { value: "Used - Good", label: "Good", desc: "Lightly used, works great" },
  { value: "Used - Fair", label: "Fair", desc: "Visible wear, functional" },
];

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function CreateListingPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [categories, setCategories] = useState<CategoryOption[]>(mockCategories);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState(
    mockCategories[0]?.slug || mockCategories[0]?._id || "electronics"
  );
  const [condition, setCondition] = useState("Used - Like New");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const user = session?.user as
    | { id?: string; name?: string; role?: string; sellerStatus?: string }
    | undefined;
  const userRole = user?.role || "user";
  const sellerStatus = user?.sellerStatus || "none";
  const isSellerOrAdmin = userRole === "seller" || userRole === "admin";
  const isApprovedSeller =
    userRole === "admin" ||
    (userRole === "seller" && sellerStatus === "approved");

  // Helper: Reset all form fields to empty/default
  const resetForm = (cats: CategoryOption[] = categories) => {
    setTitle("");
    setPrice("");
    setCategory(cats[0]?.slug || cats[0]?._id || "electronics");
    setCondition("Used - Like New");
    setLocation("");
    setImageUrl("");
    setDescription("");
  };

  // Fetch live categories from MongoDB backend
  useEffect(() => {
    fetch(`${API_URL}/api/categories`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
          setCategory(data[0].slug || data[0]._id);
        }
      })
      .catch(() => {
        // Keep mockCategories as fallback if server is temporarily offline
      });
  }, []);

  const selectedCatObj = categories.find(
    (c) => (c.slug || c._id) === category
  );

  // Upload image via Next.js server proxy (/api/upload)
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be under 5MB.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Upload failed");
      }

      setImageUrl(data.url);
      toast.success("Image uploaded successfully!");
    } catch {
      toast.error("Failed to upload image. Try again or paste a direct URL.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user) {
      toast.error("Please login first to post an ad.");
      router.push("/login");
      return;
    }

    if (!isApprovedSeller) {
      toast.error("Only approved sellers can post ads.");
      return;
    }

    if (!title.trim() || !price || !description.trim()) {
      toast.error("Please fill in title, price, and description.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/listings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          title: title.trim(),
          price: Number(price),
          category,
          condition,
          location: location.trim(),
          description: description.trim(),
          images: imageUrl.trim() ? [imageUrl.trim()] : [],
          sellerId: session.user.id,
          sellerName: session.user.name || "Seller",
          sellerRole: userRole,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to post ad.");
        return;
      }

      toast.success("Ad submitted! Waiting for admin approval.");
      resetForm();
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error("Network error. Make sure backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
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
          Please login to post an ad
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

  // Regular buyer (not seller / not admin)
  if (!isSellerOrAdmin) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Seller Access Only
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only approved sellers can post listings on LoopMart.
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

  // Seller registered, waiting for admin approval (or rejected)
  if (userRole === "seller" && !isApprovedSeller) {
    const isRejected = sellerStatus === "rejected";
    return (
      <div className="container-page max-w-xl py-16">
        <div
          className={`rounded-2xl border bg-card p-8 text-center shadow-sm ${
            isRejected ? "border-rose-200" : "border-amber-200"
          }`}
        >
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
              isRejected
                ? "bg-rose-100 text-rose-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {isRejected ? (
              <XCircle className="h-7 w-7" />
            ) : (
              <Clock className="h-7 w-7" />
            )}
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-foreground">
            {isRejected
              ? "Seller Application Rejected"
              : "Waiting for Admin Approval"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isRejected
              ? "Your seller application was not approved. Please contact support for more details or submit an updated application."
              : "Your seller account is currently under review by our admin team. You will be able to create listings and manage sales once your account is approved."}
          </p>
          <div
            className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${
              isRejected
                ? "bg-rose-50 text-rose-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            Status: {sellerStatus === "none" ? "pending" : sellerStatus}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard/seller"
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Go to Seller Dashboard
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 sm:py-10">
      <div className="container-page max-w-6xl">
        {/* Top Header */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/dashboard/seller"
              className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2.5">
              Post a New Ad
              <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
                Free Listing
              </span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Fill out the details below and watch your ad come to life in the live preview.
            </p>
          </div>
        </div>

        {/* Pending Approval Shadcn Alert */}
        {submitted && (
          <Alert className="mb-6 border-amber-500/40 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <Clock className="h-4 w-4 text-amber-600" />
            <AlertTitle className="font-bold">
              Ad Submitted — Waiting for Admin Approval
            </AlertTitle>
            <AlertDescription className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm">
                Your listing has been saved as <strong>pending</strong>. Once an admin
                approves it, it will appear on the public marketplace.
              </span>
              <div className="flex shrink-0 gap-2">
                <Link
                  href="/dashboard/seller/listings"
                  className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700 transition"
                >
                  View My Listings
                </Link>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-bold hover:bg-amber-100 dark:hover:bg-amber-900/40 transition"
                >
                  Dismiss
                </button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Main 2-Column Grid */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* LEFT: Form Section (7 cols) */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
            {/* 1. Live Category Selector */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                  1
                </span>
                <h2 className="text-base font-bold text-foreground">
                  Choose a Category
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {categories.map((cat) => {
                  const catValue = cat.slug || cat._id;
                  const active = category === catValue;
                  return (
                    <button
                      type="button"
                      key={cat._id}
                      onClick={() => setCategory(catValue)}
                      className={`group flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition ${
                        active
                          ? "border-brand bg-brand/10 text-brand shadow-sm ring-1 ring-brand"
                          : "border-border bg-background text-foreground hover:border-brand/50 hover:bg-muted/50"
                      }`}
                    >
                      <span className="text-2xl">{cat.icon || "📦"}</span>
                      <span className="text-xs font-semibold">{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Product Details */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                  2
                </span>
                <h2 className="text-base font-bold text-foreground">
                  Product Details
                </h2>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-foreground">
                  Ad Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. iPhone 13 Pro 128GB (Alpine Green)"
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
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
                      placeholder="65000"
                      className="w-full rounded-xl border border-input bg-background pl-8 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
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
                      placeholder="e.g. Dhanmondi, Dhaka"
                      className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                    />
                  </div>
                </div>
              </div>

              {/* Condition Cards */}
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
                          {active && (
                            <CheckCircle2 className="h-4 w-4 text-brand" />
                          )}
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
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share usage time, battery health, warranty, scratches, or included accessories..."
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>

            {/* 3. Product Photo (via /api/upload proxy) */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                  3
                </span>
                <h2 className="text-base font-bold text-foreground">
                  Product Photo
                </h2>
              </div>

              {/* File Upload Dropzone */}
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-background p-6 text-center hover:border-brand/60 hover:bg-muted/40 transition">
                {uploading ? (
                  <>
                    <Loader2 className="h-8 w-8 animate-spin text-brand" />
                    <span className="text-sm font-semibold text-brand">
                      Uploading image...
                    </span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    <div className="text-sm">
                      <span className="font-semibold text-brand">Click to upload</span>{" "}
                      <span className="text-muted-foreground">or drag & drop</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      PNG, JPG, WEBP up to 5MB
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              {/* Auto-filled URL preview / manual fallback */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                  Or paste image URL directly
                </label>
                <div className="relative">
                  <ImageIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://i.ibb.co/..."
                    className="w-full rounded-xl border border-input bg-background pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || uploading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-4 text-base font-bold text-white shadow-md hover:bg-brand-dark hover:shadow-lg disabled:opacity-60 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Publishing Your Ad...
                </>
              ) : uploading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Uploading Image...
                </>
              ) : (
                <>
                  <Tag className="h-5 w-5" />
                  Publish Ad Now
                </>
              )}
            </button>
          </form>

          {/* RIGHT: Sticky Live Preview (5 cols) */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <Eye className="h-4 w-4 text-brand" />
                  Live Ad Preview
                </span>
                <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                  Real-time
                </span>
              </div>

              {/* Preview Card */}
              <div className="overflow-hidden rounded-xl border border-border bg-background shadow-sm">
                <div className="relative aspect-[4/3] w-full bg-muted flex items-center justify-center overflow-hidden">
                  {imageUrl.trim() ? (
                    <img
                      src={imageUrl}
                      alt={title || "Preview"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <ImageIcon className="h-10 w-10 opacity-40" />
                      <span className="text-xs font-medium">
                        Product image preview
                      </span>
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {condition}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-brand">
                      {selectedCatObj?.name || category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {location || "Dhaka"}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-foreground line-clamp-1">
                    {title || "Your product title will appear here"}
                  </h3>

                  <p className="text-xs text-muted-foreground line-clamp-2 min-h-[2rem]">
                    {description ||
                      "Write a clear description to help buyers trust and buy your item faster."}
                  </p>

                  <div className="flex items-center justify-between border-t border-border pt-3 mt-2">
                    <p className="text-xl font-extrabold text-brand">
                      ৳ {price ? Number(price).toLocaleString("en-IN") : "0"}
                    </p>
                    <span className="text-xs font-medium text-muted-foreground">
                      by {session.user.name || "You"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Seller Tips Card */}
            <div className="rounded-2xl border border-brand/20 bg-brand/5 p-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-bold text-brand">
                <ShieldCheck className="h-5 w-5" />
                Tips for a Fast Sale
              </div>
              <ul className="space-y-1.5 text-xs text-foreground/80">
                <li>• Use clear, well-lit photos of the actual item.</li>
                <li>• Mention battery health, warranty, or any flaws honestly.</li>
                <li>• Set a fair market price in BDT to get quicker offers.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}