"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X, PackageOpen, Loader2 } from "lucide-react";
import { mockCategories } from "@/lib/mock-data";
import { ListingCondition } from "@/lib/types";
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

  const [listings, setListings] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<CategoryOption[]>(mockCategories);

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

  // Sync URL query params (e.g. clicking a category from Navbar/Home)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCategory(urlCategory);
    setSearch(urlSearch);
    setDebouncedSearch(urlSearch);
    setCurrentPage(1);
  }, [urlCategory, urlSearch]);

  // Debounce search input so we don't spam the backend on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch live categories from backend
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

  // Backend-driven fetch (search, filter, sort, pagination handled by MongoDB)
  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
        if (category && category !== "all") params.set("category", category);
        if (condition && condition !== "all") params.set("condition", condition);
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

  return (
    <div className="container-page py-8">
      {/* Page Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Browse Listings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Showing {listings.length} of {totalCount} verified pre-owned products
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile Filter Toggle */}
          <button
            onClick={() => setMobileFilterOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Sort listings"
            className="rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:border-brand focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popular">Most Viewed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Filter Sidebar */}
        <aside
          className={`${
            mobileFilterOpen ? "block" : "hidden"
          } lg:block h-fit rounded-xl border border-border bg-card p-5 shadow-sm`}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-foreground">
              Filters
            </h2>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Reset All
            </button>
          </div>

          <div className="space-y-5">
            {/* Search */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Title or keyword..."
                  className="w-full rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm focus:border-brand focus:outline-none"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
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
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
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
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
                />
                <span className="text-muted-foreground">-</span>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Max"
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
                />
              </div>
            </div>

            {/* Condition */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Condition
              </label>
              <select
                value={condition}
                onChange={(e) => {
                  setCondition(e.target.value as "all" | ListingCondition);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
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
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Location
              </label>
              <select
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-brand focus:outline-none"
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
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand py-2 text-sm font-semibold text-white lg:hidden"
              >
                <X className="h-4 w-4" />
                Apply Filters
              </button>
            )}
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card py-24 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-brand" />
              <p className="mt-3 text-sm text-muted-foreground">
                Loading live listings...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
              <p className="text-sm font-semibold text-destructive">{error}</p>
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center">
              <PackageOpen className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-3 text-lg font-bold text-foreground">
                No listings match your filters
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try clearing a filter or posting a new ad.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((item) => (
                  <ListingCard key={item._id} listing={item} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium disabled:opacity-40 hover:border-brand transition"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`h-9 w-9 rounded-lg text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-brand text-white"
                            : "border border-border bg-card text-foreground hover:border-brand"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium disabled:opacity-40 hover:border-brand transition"
                  >
                    Next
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