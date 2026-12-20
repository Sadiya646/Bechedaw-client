"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  PackageOpen,
  Loader2,
  MapPin,
  Sparkles,
  Tag,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { mockCategories } from "@/lib/mock-data";
import { Listing, ListingCondition } from "@/lib/types";
import ListingCard from "@/components/listings/ListingCard";

const ITEMS_PER_PAGE = 6;
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface CategoryOption {
  _id: string;
  name: string;
  slug?: string;
}

const COMMON_LOCATIONS = [
  "Dhaka",
  "Dhanmondi",
  "Mirpur",
  "Uttara",
  "Gulshan",
  "Banani",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
];

function BrowseListingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlCategory = searchParams.get("category") || "all";
  const urlSearch = searchParams.get("search") || "";

  const [listings, setListings] = useState<Listing[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] =
    useState<CategoryOption[]>(mockCategories);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);
  const [category, setCategory] = useState(urlCategory);
  const [condition, setCondition] = useState<"all" | ListingCondition>("all");
  const [location, setLocation] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync URL query params
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCategory(urlCategory);
    setSearch(urlSearch);
    setDebouncedSearch(urlSearch);
    setCurrentPage(1);
  }, [urlCategory, urlSearch]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch live categories
  useEffect(() => {
    fetch(`${API_URL}/api/categories`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {
        // Keep mockCategories as fallback
      });
  }, []);

  // Backend-driven fetch
  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (debouncedSearch.trim())
          params.set("search", debouncedSearch.trim());
        if (category && category !== "all") params.set("category", category);
        if (condition && condition !== "all")
          params.set("condition", condition);
        if (location && location !== "all") params.set("location", location);
        if (minPrice !== "") params.set("minPrice", minPrice);
        if (maxPrice !== "") params.set("maxPrice", maxPrice);
        if (sortBy) params.set("sort", sortBy);
        params.set("page", String(currentPage));
        params.set("limit", String(ITEMS_PER_PAGE));

        const res = await fetch(`${API_URL}/api/listings?${params.toString()}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to load listings");

        const data = await res.json();
        setListings(Array.isArray(data) ? data : data.items || []);
        setTotalCount(data.total ?? (Array.isArray(data) ? data.length : 0));
        setTotalPages(Math.max(1, data.totalPages || 1));
      } catch {
        setError(
          "Could not load listings from server. Make sure backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [
    debouncedSearch,
    category,
    condition,
    location,
    minPrice,
    maxPrice,
    sortBy,
    currentPage,
  ]);

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("all");
    setCondition("all");
    setLocation("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("newest");
    setCurrentPage(1);
    router.push("/listings");
  };

  const hasActiveFilters =
    debouncedSearch.trim() !== "" ||
    category !== "all" ||
    condition !== "all" ||
    location !== "all" ||
    minPrice !== "" ||
    maxPrice !== "";

  const activeCategoryName =
    category === "all"
      ? null
      : categories.find((c) => (c.slug || c._id) === category)?.name || category;

  return (
    <div className="min-h-screen bg-muted/25 pb-14">
      {/* Top Hero Banner */}
      <div className="border-b border-border bg-gradient-to-br from-brand/10 via-background to-emerald-500/5">
        <div className="container-page py-8 sm:py-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
                <Sparkles className="h-3 w-3" />
                Verified Community Deals
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Browse Listings
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Discover{" "}
                <span className="font-bold text-foreground">{totalCount}</span>{" "}
                pre-owned products from verified sellers across Bangladesh.
              </p>
            </div>

            {/* Quick Search Bar in Header */}
            <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
              <div className="relative w-full sm:w-72 md:w-80">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search phones, laptops, bikes..."
                  className="w-full rounded-2xl border border-input bg-card py-2.5 pl-10 pr-9 text-sm shadow-sm placeholder:text-muted-foreground focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileFilterOpen((prev) => !prev)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-2.5 text-sm font-semibold shadow-sm hover:border-brand lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4 text-brand" />
                  Filters
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                  aria-label="Sort listings"
                  className="flex-1 rounded-2xl border border-input bg-card px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition sm:flex-none"
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="popular">Most Viewed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground mr-1">
                Active filters:
              </span>
              {activeCategoryName && (
                <button
                  onClick={() => {
                    setCategory("all");
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand hover:bg-brand/20 transition"
                >
                  <Tag className="h-3 w-3" />
                  {activeCategoryName}
                  <X className="h-3 w-3" />
                </button>
              )}
              {condition !== "all" && (
                <button
                  onClick={() => {
                    setCondition("all");
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:border-brand transition"
                >
                  {condition}
                  <X className="h-3 w-3" />
                </button>
              )}
              {location !== "all" && (
                <button
                  onClick={() => {
                    setLocation("all");
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:border-brand transition"
                >
                  <MapPin className="h-3 w-3 text-brand" />
                  {location}
                  <X className="h-3 w-3" />
                </button>
              )}
              {(minPrice !== "" || maxPrice !== "") && (
                <button
                  onClick={() => {
                    setMinPrice("");
                    setMaxPrice("");
                    setCurrentPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:border-brand transition"
                >
                  ৳ {minPrice || "0"} – {maxPrice || "Any"}
                  <X className="h-3 w-3" />
                </button>
              )}
              <button
                onClick={resetFilters}
                className="ml-1 inline-flex items-center gap-1 text-xs font-bold text-destructive hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Clear all
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container-page mt-8 grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Sticky Filter Sidebar */}
        <aside
          className={`${
            mobileFilterOpen ? "block" : "hidden"
          } lg:block lg:sticky lg:top-24 h-fit rounded-3xl border border-border bg-card p-6 shadow-sm`}
        >
          <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <h2 className="font-display text-base font-extrabold text-foreground">
                Filters
              </h2>
            </div>
            <button
              onClick={resetFilters}
              className="text-xs font-bold text-brand hover:underline"
            >
              Reset
            </button>
          </div>

          <div className="space-y-5">
            {/* Category */}
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat.slug || cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Price Range (৳)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => {
                    setMinPrice(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Min"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
                <span className="text-xs font-bold text-muted-foreground">
                  to
                </span>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Max"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>
            </div>

            {/* Condition */}
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Condition
              </label>
              <select
                value={condition}
                onChange={(e) => {
                  setCondition(e.target.value as "all" | ListingCondition);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
              >
                <option value="all">Any Condition</option>
                <option value="New">New</option>
                <option value="Used - Like New">Like New</option>
                <option value="Used - Good">Good</option>
                <option value="Used - Fair">Fair</option>
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Location
              </label>
              <select
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
              >
                <option value="all">All Locations</option>
                {COMMON_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {mobileFilterOpen && (
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand py-2.5 text-sm font-bold text-white shadow-sm lg:hidden"
              >
                Apply Filters
              </button>
            )}
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: ITEMS_PER_PAGE }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                >
                  <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
                  <div className="p-4 space-y-3">
                    <div className="h-3 w-1/3 animate-pulse rounded-full bg-muted" />
                    <div className="h-4 w-5/6 animate-pulse rounded-full bg-muted" />
                    <div className="h-3 w-1/2 animate-pulse rounded-full bg-muted" />
                    <div className="flex items-center justify-between pt-2">
                      <div className="h-5 w-20 animate-pulse rounded-full bg-muted" />
                      <div className="h-8 w-24 animate-pulse rounded-xl bg-muted" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-10 text-center">
              <p className="text-sm font-bold text-destructive">{error}</p>
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card py-24 px-6 text-center shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <PackageOpen className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-foreground">
                No listings match your filters
              </h3>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                Try adjusting your price range, clearing a filter, or searching
                with a different keyword.
              </p>
              <button
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-brand-dark transition"
              >
                <RotateCcw className="h-4 w-4" />
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((item) => (
                  <ListingCard key={item._id} listing={item} />
                ))}
              </div>

              {/* Polished Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold shadow-sm disabled:opacity-40 hover:border-brand hover:text-brand transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>

                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`h-10 w-10 rounded-xl text-sm font-bold transition ${
                            currentPage === page
                              ? "bg-brand text-white shadow-sm"
                              : "border border-border bg-card text-foreground hover:border-brand hover:text-brand"
                          }`}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold shadow-sm disabled:opacity-40 hover:border-brand hover:text-brand transition"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BrowseListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand" />
        </div>
      }
    >
      <BrowseListingsContent />
    </Suspense>
  );
}