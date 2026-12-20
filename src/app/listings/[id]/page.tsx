"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import {
  ArrowLeft,
  Heart,
  MapPin,
  ShieldCheck,
  Star,
  Eye,
  Clock,
  ShoppingBag,
  CheckCircle2,
  Loader2,
  Pencil,
  CreditCard,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { mockReviews } from "@/lib/mock-data";
import { Listing } from "@/lib/types";
import ListingCard from "@/components/listings/ListingCard";
import ShareButton from "@/components/listings/ShareButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ListingWithExtra extends Listing {
  category?: string;
}

const getConditionStyle = (condition?: string) => {
  const c = (condition || "").toLowerCase();
  if (c.includes("new") && !c.includes("like")) {
    return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
  }
  if (c.includes("like")) {
    return "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300";
  }
  if (c.includes("refurbished")) {
    return "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300";
  }
  return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
};

export default function ListingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const id = params?.id as string;

  const [listing, setListing] = useState<ListingWithExtra | null>(null);
  const [relatedListings, setRelatedListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [wishlisted, setWishlisted] = useState(false);

  // SSLCommerz Quick Checkout Modal State
  const [showPayModal, setShowPayModal] = useState(false);
  const [buyerPhone, setBuyerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isSellerAccount = userRole === "seller";

  // Check if item is already in user's wishlist
  useEffect(() => {
    if (!session?.user?.id || !id) return;
    fetch(`${API_URL}/api/wishlist/${session.user.id}/${id}`)
      .then((r) => r.json())
      .then((d: { saved?: boolean }) => setWishlisted(!!d.saved))
      .catch(() => {});
  }, [session?.user?.id, id]);

  useEffect(() => {
    if (!id) return;

    const fetchListing = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/listings/${id}`, {
          cache: "no-store",
        });

        if (!res.ok) {
          setListing(null);
          return;
        }

        const data: ListingWithExtra = await res.json();
        setListing(data);

        // Fetch related listings in same category
        const cat = data.category || data.categoryId;
        if (cat) {
          const relRes = await fetch(
            `${API_URL}/api/listings?category=${encodeURIComponent(cat)}&limit=4`,
            { cache: "no-store" }
          );
          if (relRes.ok) {
            const relData: Listing[] | { items?: Listing[] } =
              await relRes.json();
            const items: Listing[] = Array.isArray(relData)
              ? relData
              : relData.items || [];
            setRelatedListings(
              items.filter((item) => item._id !== data._id).slice(0, 3)
            );
          }
        }
      } catch {
        setListing(null);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  const reviews = listing
    ? mockReviews.filter((rev) => rev.sellerId === listing.sellerId)
    : [];

  if (loading) {
    return (
      <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
        <p className="mt-3 text-sm text-muted-foreground">
          Loading listing details...
        </p>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container-page flex flex-col items-center justify-center py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">
          Listing not found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This item may have been sold or removed.
        </p>
        <Link
          href="/listings"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Browse Listings
        </Link>
      </div>
    );
  }

  const isOwner = Boolean(
    session?.user?.id && listing.sellerId === session.user.id
  );
  const isSold = listing.status === "sold";

  const handleToggleWishlist = async () => {
    if (!session?.user) {
      toast.error("Please login first to save items.");
      router.push("/login");
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/wishlist/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: session.user.id,
          listingId: listing._id,
          title: listing.title,
          price: listing.price,
          image: listing.images?.[0] || "",
          location: listing.location,
          condition: listing.condition,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data: { saved: boolean; message: string } = await res.json();
      setWishlisted(data.saved);
      toast.success(data.message);
    } catch {
      toast.error("Failed to update wishlist.");
    }
  };

  const handleBuyNow = () => {
    if (isSellerAccount) {
      toast.error("Seller accounts are not allowed to buy items.");
      return;
    }
    if (!session?.user) {
      toast.error("Please login first to place an order.");
      router.push("/login");
      return;
    }
    toast.success("Proceeding to checkout...");
    router.push(`/checkout?listingId=${listing._id}`);
  };

  const openSSLModal = () => {
    if (isSellerAccount) {
      toast.error("Seller accounts are not allowed to buy items.");
      return;
    }
    if (!session?.user) {
      toast.error("Please login first to pay online.");
      router.push("/login");
      return;
    }
    setShowPayModal(true);
  };

  const handleSSLCommerzPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      toast.error("Please login first to place an order.");
      return;
    }
    if (!buyerPhone.trim() || !shippingAddress.trim()) {
      toast.error("Please enter your phone number and shipping address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/payments/sslcommerz/init`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing._id,
          listingTitle: listing.title,
          listingImage: listing.images?.[0] || "",
          price: listing.price,
          sellerId: listing.sellerId,
          sellerName: listing.sellerName || "Seller",
          buyerId: session.user.id,
          buyerName: session.user.name || "Buyer",
          buyerEmail: session.user.email || "",
          buyerPhone: buyerPhone.trim(),
          shippingAddress: shippingAddress.trim(),
          buyerRole: userRole,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Failed to initiate payment.");
      }

      // Redirect to SSLCommerz Sandbox Gateway (bKash/Nagad/Cards)
      window.location.href = data.url;
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Payment initialization failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-8">
      {/* Breadcrumb / Back */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </Link>

        <div className="flex items-center gap-2">
          <ShareButton
            title={listing.title}
            price={listing.price}
            listingId={listing._id}
          />
          {!isSellerAccount && (
            <button
              onClick={handleToggleWishlist}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:border-brand transition"
            >
              <Heart
                className={`h-3.5 w-3.5 ${
                  wishlisted ? "fill-red-500 text-red-500" : ""
                }`}
              />
              {wishlisted ? "Saved" : "Save"}
            </button>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Image & Description */}
        <div className="space-y-6 lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            <div className="relative aspect-[16/10] w-full bg-muted">
              <img
                src={listing.images?.[0] || "/placeholder-product.png"}
                alt={listing.title}
                className="h-full w-full object-cover"
              />
              {listing.isFeatured && (
                <span className="absolute left-4 top-4 rounded-full bg-brand-amber px-3 py-1 text-xs font-bold text-white shadow">
                  Featured
                </span>
              )}
              {isSold && (
                <span className="absolute right-4 top-4 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white shadow">
                  SOLD
                </span>
              )}
            </div>
          </div>

          {/* Description Card */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-foreground">
              Product Description
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
              {listing.description}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted-foreground">Condition</p>
                <p className="mt-0.5 text-sm font-semibold capitalize text-foreground">
                  {listing.condition}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Category</p>
                <p className="mt-0.5 text-sm font-semibold capitalize text-foreground">
                  {listing.categoryName || listing.category || "General"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Location</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {listing.location}
                </p>
              </div>
            </div>
          </div>

          {/* Seller Reviews */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-display text-lg font-bold text-foreground">
              Seller Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No reviews yet for this seller.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="rounded-xl border border-border bg-background p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-foreground">
                        {rev.reviewerName || "Verified Buyer"}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Price, Buy Now & Seller Trust Card */}
        <div className="space-y-6">
          <div className="sticky top-28 space-y-6">
            {/* Purchase Card */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${getConditionStyle(
                    listing.condition
                  )}`}
                >
                  {listing.condition}
                </span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Eye className="h-3.5 w-3.5" />
                  {listing.views ?? 0} views
                </span>
              </div>

              <h1 className="font-display text-xl font-extrabold text-foreground sm:text-2xl">
                {listing.title}
              </h1>

              <div className="mt-4 text-3xl font-extrabold text-brand">
                ৳ {Number(listing.price || 0).toLocaleString("en-BD")}
              </div>

              <div className="mt-3 space-y-2 text-xs text-muted-foreground">
                <p className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-brand" />
                  {listing.location}
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-brand" />
                  Posted{" "}
                  {listing.createdAt
                    ? new Date(listing.createdAt).toLocaleDateString("en-BD")
                    : "Recently"}
                </p>
              </div>

              {isSellerAccount ? (
                <div className="mt-6 space-y-2.5">
                  <button
                    disabled
                    className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-muted py-3 text-sm font-bold text-muted-foreground"
                  >
                    Seller accounts cannot buy items
                  </button>
                  <p className="text-center text-xs text-muted-foreground">
                    Please login with a Buyer account to purchase products.
                  </p>
                  {isOwner && (
                    <Link
                      href={`/dashboard/seller/listings/${listing._id}/edit`}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand py-2.5 text-sm font-bold text-brand hover:bg-brand hover:text-white transition"
                    >
                      <Pencil className="h-4 w-4" />
                      Edit Your Listing
                    </Link>
                  )}
                </div>
              ) : isSold ? (
                <button
                  disabled
                  className="mt-6 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-muted py-3 text-sm font-bold text-muted-foreground"
                >
                  Sold Out
                </button>
              ) : (
                <div className="mt-6 space-y-2.5">
                  <button
                    onClick={openSSLModal}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
                  >
                    <CreditCard className="h-4 w-4" />
                    Pay Online (bKash / Nagad / Card)
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand bg-brand/5 py-2.5 text-sm font-bold text-brand transition hover:bg-brand hover:text-white"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Buy Now (Cash on Delivery)
                  </button>
                </div>
              )}

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Protected by SSLCommerz Secure Checkout
              </p>
            </div>

            {/* Seller Trust Card */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Seller Information
              </h3>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/10 text-lg font-extrabold text-brand">
                  {(listing.sellerName || "S")[0]}
                </div>
                <div>
                  <p className="flex items-center gap-1.5 font-display text-base font-bold text-foreground">
                    {listing.sellerName || "Verified Seller"}
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    <span className="font-semibold text-foreground">
                      {listing.sellerRating || 4.9}
                    </span>
                    · Admin Verified Seller
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SSLCommerz Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h2 className="font-display text-lg font-extrabold text-foreground">
                  SSLCommerz Online Payment
                </h2>
                <p className="text-xs text-muted-foreground">
                  Pay securely via bKash, Nagad, Rocket, or Card
                </p>
              </div>
              <button
                onClick={() => setShowPayModal(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSSLCommerzPayment} className="mt-5 space-y-4">
              <div className="rounded-xl bg-muted/40 p-3 text-xs">
                <p className="font-bold text-foreground">{listing.title}</p>
                <p className="mt-1 text-sm font-extrabold text-brand">
                  ৳ {Number(listing.price || 0).toLocaleString("en-BD")}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-foreground">
                  Shipping Address
                </label>
                <textarea
                  rows={3}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House, Road, Area, City..."
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm focus:border-brand focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 transition"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Redirecting to SSLCommerz...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    Proceed to Pay ৳{" "}
                    {Number(listing.price || 0).toLocaleString("en-BD")}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Related Listings */}
      {relatedListings.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 font-display text-2xl font-extrabold text-foreground">
            Similar Listings
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedListings.map((item) => (
              <ListingCard key={item._id} listing={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}