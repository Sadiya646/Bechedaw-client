"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import {
  Search,
  Menu,
  X,
  Heart,
  ShoppingBag,
  ShieldCheck,
  CreditCard,
  LayoutDashboard,
  Package,
  Settings,
  LogOut,
  ChevronDown,
  PlusCircle,
  BarChart3,
  FolderKanban,
  MessageSquare,
} from "lucide-react";
import { mockCategories } from "@/lib/mock-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface NavCategory {
  _id: string;
  name: string;
  slug?: string;
  icon?: string;
  image?: string;
  listingCount?: number;
}

const navLinks = [
  { label: "HOME", href: "/" },
  { label: "BROWSE LISTINGS", href: "/listings" },
  { label: "CATEGORIES", href: "/categories" },
  { label: "ABOUT US", href: "/about" },
  { label: "CONTACT", href: "/contact" },
];

const getInitials = (name?: string) => {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);

  const [categories, setCategories] = useState<NavCategory[]>(mockCategories);
  const [profileImage, setProfileImage] = useState("");
  const [profileName, setProfileName] = useState("");

  const user = session?.user as
    | {
        id: string;
        name: string;
        email: string;
        image?: string | null;
        role?: string;
        sellerStatus?: string;
      }
    | undefined;

  const userRole = user?.role || "user";
  const isAdmin = userRole === "admin";
  const isSeller = userRole === "seller";
  const isBuyer = userRole === "user";

  // Fetch live categories from MongoDB backend
  useEffect(() => {
    fetch(`${API_URL}/api/categories`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      })
      .catch(() => {
        // Keep mockCategories as fallback if server is temporarily offline
      });
  }, []);

  // Fetch latest saved profile image & name from MongoDB
  useEffect(() => {
    if (!user?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProfileImage("");
      setProfileName("");
      return;
    }

    setProfileImage(user.image || "");
    setProfileName(user.name || "");

    fetch(`${API_URL}/api/user/profile/${user.id}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.image) setProfileImage(data.image);
        if (data?.name) setProfileName(data.name);
      })
      .catch(() => {});
  }, [user?.id, user?.image, user?.name]);

  const handleLogout = async () => {
    await signOut();
    setAccountOpen(false);
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (selectedCategory !== "all") params.set("category", selectedCategory);
    router.push(`/listings${params.toString() ? `?${params.toString()}` : ""}`);
    setMobileOpen(false);
  };

  const getDashboardHref = (role: string) => {
    if (role === "admin") return "/dashboard/admin";
    if (role === "seller") return "/dashboard/seller";
    return "/dashboard/orders";
  };

  const displayName = profileName || user?.name || "Profile";
  const displayImage = profileImage || user?.image || "";

  return (
    <header className="sticky top-0 z-50 w-full bg-card shadow-sm">
      {/* 1. TOP UTILITY BAR */}
      <div className="hidden border-b border-border bg-muted/60 text-xs text-muted-foreground sm:block">
        <div className="container-page flex h-9 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-brand" />
              Verified Sellers & Moderated Listings
            </span>
            <span className="hidden items-center gap-1.5 md:flex">
              <CreditCard className="h-3.5 w-3.5 text-brand" />
              Secure Online Payment via{" "}
              <strong className="text-brand">Stripe & SSLCommerz</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {!isAdmin && (
              <Link
                href={
                  isSeller
                    ? "/dashboard/seller/listings/create"
                    : "/become-seller"
                }
                className="hover:text-brand transition"
              >
                {isSeller ? "Post an Ad" : "Become a Seller"}
              </Link>
            )}
            {isBuyer && (
              <>
                <span className="text-border">|</span>
                <Link
                  href={user ? "/dashboard/orders" : "/login"}
                  className="hover:text-brand transition"
                >
                  Track Order
                </Link>
              </>
            )}
            {!isAdmin && <span className="text-border">|</span>}
            <Link href="/contact" className="hover:text-brand transition">
              Help
            </Link>
          </div>
        </div>
      </div>

      {/* 2. MIDDLE MAIN BAR */}
      <div className="border-b border-border bg-card">
        <div className="container-page flex h-16 sm:h-[72px] items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white font-extrabold text-xl shadow-sm">
              B
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl font-extrabold tracking-tight text-foreground">
                Beche<span className="text-brand">daw</span>
              </span>
              <span className="text-[10px] font-medium text-muted-foreground mt-0.5">
                Buy Smart, Sell Safe
              </span>
            </div>
          </Link>

          {/* Center Search Bar + Live Category Select */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-2xl items-center overflow-hidden rounded-lg border border-input bg-card focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 transition"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for phones, laptops, furniture and more..."
              className="flex-1 bg-transparent px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <div className="h-6 w-px bg-border" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Select Category"
              className="bg-transparent px-3 py-2.5 text-sm text-foreground focus:outline-none cursor-pointer"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug || cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              aria-label="Search"
              className="flex h-[42px] w-12 items-center justify-center bg-brand text-white hover:bg-brand-dark transition shrink-0"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>

          {/* Right Icon Actions */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            {isPending ? (
              <div className="h-9 w-28 animate-pulse rounded-lg bg-muted" />
            ) : !user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted transition"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark transition"
                >
                  Register
                </Link>
              </div>
            ) : (
              <>
                {/* Profile Dropdown (Fancy Design) */}
                <div className="relative">
                  <button
                    onClick={() => setAccountOpen((prev) => !prev)}
                    className="flex items-center gap-2 rounded-full border border-border bg-card pl-1 pr-3 py-1 shadow-sm hover:border-emerald-500 transition cursor-pointer"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-600/15 text-xs font-extrabold text-emerald-700 border border-emerald-500/20">
                      {displayImage ? (
                        <img
                          src={displayImage}
                          alt={displayName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(displayName)
                      )}
                    </div>
                    <span className="max-w-[100px] truncate text-xs font-bold text-foreground">
                      {displayName}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>

                  {accountOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setAccountOpen(false)}
                      />
                      <div className="absolute right-0 mt-2.5 w-64 z-20 overflow-hidden rounded-2xl border border-border bg-card shadow-xl ring-1 ring-black/5">
                        {/* Fancy Header Card */}
                        <div className="bg-gradient-to-br from-emerald-600/10 via-teal-500/5 to-transparent border-b border-border px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-600 text-sm font-extrabold text-white shadow-sm ring-2 ring-white">
                              {displayImage ? (
                                <img
                                  src={displayImage}
                                  alt={displayName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                getInitials(displayName)
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-sm font-extrabold text-foreground">
                                {displayName}
                              </p>
                              <div className="mt-0.5 flex items-center gap-1.5">
                                <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                  {userRole} Account
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Menu Links */}
                        <div className="p-2 space-y-0.5">
                          <Link
                            href={getDashboardHref(userRole)}
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                          >
                            <LayoutDashboard className="h-4 w-4 text-emerald-600" />
                            {isAdmin
                              ? "Admin Dashboard"
                              : isSeller
                              ? "Seller Dashboard"
                              : "Dashboard"}
                          </Link>

                          {/* Admin Quick Links */}
                          {isAdmin && (
                            <>
                              <Link
                                href="/dashboard/admin/analytics"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <BarChart3 className="h-4 w-4 text-emerald-600" />
                                Analytics & Charts
                              </Link>
                              <Link
                                href="/dashboard/admin/transactions"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <CreditCard className="h-4 w-4 text-emerald-600" />
                                Transactions
                              </Link>
                              <Link
                                href="/dashboard/admin/listings"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <Package className="h-4 w-4 text-emerald-600" />
                                Manage Listings
                              </Link>
                              <Link
                                href="/dashboard/admin/categories"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <FolderKanban className="h-4 w-4 text-emerald-600" />
                                Manage Categories
                              </Link>
                            </>
                          )}

                          {/* Seller Links */}
                          {isSeller && (
                            <>
                              <Link
                                href="/dashboard/seller/listings/create"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl bg-emerald-600/10 px-3 py-2 text-sm font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white transition"
                              >
                                <PlusCircle className="h-4 w-4" />
                                Post New Ad
                              </Link>

                              <Link
                                href="/dashboard/seller/listings"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <Package className="h-4 w-4 text-emerald-600" />
                                My Listings
                              </Link>

                              <Link
                                href="/dashboard/seller/sales"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <ShoppingBag className="h-4 w-4 text-emerald-600" />
                                My Sales
                              </Link>
                            </>
                          )}

                          {/* Buyer Links */}
                          {isBuyer && (
                            <>
                              <Link
                                href="/dashboard/orders"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <ShoppingBag className="h-4 w-4 text-emerald-600" />
                                My Orders
                              </Link>

                              <Link
                                href="/dashboard/user/reviews"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <MessageSquare className="h-4 w-4 text-emerald-600" />
                                My Reviews
                              </Link>

                              <Link
                                href="/wishlist"
                                onClick={() => setAccountOpen(false)}
                                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                              >
                                <Heart className="h-4 w-4 text-emerald-600" />
                                Wishlist
                              </Link>
                            </>
                          )}

                          <Link
                            href={
                              isAdmin
                                ? "/dashboard/admin/profile"
                                : isSeller
                                ? "/dashboard/seller/profile"
                                : "/dashboard/orders/profile"
                            }
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-foreground hover:bg-emerald-50 hover:text-emerald-700 transition"
                          >
                            <Settings className="h-4 w-4 text-emerald-600" />
                            Profile Settings
                          </Link>
                        </div>

                        {/* Footer Logout */}
                        <div className="border-t border-border bg-muted/30 p-2">
                          <button
                            onClick={handleLogout}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <LogOut className="h-4 w-4" />
                            Logout
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Buyer-only Wishlist & Orders */}
                {isBuyer && (
                  <>
                    <Link
                      href="/wishlist"
                      className="relative flex flex-col items-center gap-0.5 text-foreground hover:text-brand transition"
                    >
                      <Heart className="h-5 w-5" />
                      <span className="text-[11px] font-medium">Wishlist</span>
                    </Link>

                    <Link
                      href="/dashboard/orders"
                      className="relative flex flex-col items-center gap-0.5 text-foreground hover:text-brand transition"
                    >
                      <ShoppingBag className="h-5 w-5" />
                      <span className="text-[11px] font-medium">Orders</span>
                    </Link>
                  </>
                )}

                {/* Role-Based Quick CTA */}
                {isAdmin ? (
                  <Link
                    href="/dashboard/admin"
                    className="flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-dark transition"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Panel
                  </Link>
                ) : isSeller ? (
                  <Link
                    href="/dashboard/seller/listings/create"
                    className="flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-dark transition"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Post Ad
                  </Link>
                ) : (
                  <Link
                    href="/become-seller"
                    className="flex items-center gap-1.5 rounded-lg border border-brand px-3.5 py-2 text-xs font-bold text-brand hover:bg-brand hover:text-white transition"
                  >
                    Become a Seller
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-foreground hover:bg-muted"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* 3. BOTTOM NAVIGATION BAR */}
      <div className="hidden md:block border-b border-border bg-card">
        <div className="container-page relative flex h-12 items-center">
          {/* All Categories Dropdown Button (Left) */}
          <div className="relative z-10 shrink-0">
            <button
              onClick={() => setCatMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-foreground hover:text-brand transition"
            >
              <Menu className="h-4 w-4" />
              ALL CATEGORIES
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {catMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setCatMenuOpen(false)}
                />
                <div className="absolute left-0 mt-3 w-56 z-20 rounded-xl border border-border bg-card p-1.5 shadow-lg">
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      href={`/listings?category=${cat.slug || cat._id}`}
                      onClick={() => setCatMenuOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition"
                    >
                      <span className="flex items-center gap-2 truncate">
                        {cat.icon && <span>{cat.icon}</span>}
                        <span className="truncate">{cat.name}</span>
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {cat.listingCount ?? 0}
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Horizontal Nav Links (Center) */}
          <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-7">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex h-12 items-center text-xs font-bold tracking-wide transition ${
                    isActive
                      ? "text-brand"
                      : "text-foreground/80 hover:text-brand"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-brand" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      {mobileOpen && (
        <div className="md:hidden border-b border-border bg-card px-4 py-4 space-y-4">
          <form
            onSubmit={handleSearch}
            className="flex overflow-hidden rounded-lg border border-input"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 bg-transparent px-3 py-2 text-sm focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="bg-brand px-3.5 text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                  pathname === link.href
                    ? "bg-accent text-brand"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border pt-3">
            {user ? (
              <div className="flex flex-col space-y-1">
                <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                    {displayImage ? (
                      <img
                        src={displayImage}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(displayName)
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {userRole} Account
                    </p>
                  </div>
                </div>

                <Link
                  href={getDashboardHref(userRole)}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                >
                  {isAdmin
                    ? "Admin Dashboard"
                    : isSeller
                    ? "Seller Dashboard"
                    : `Dashboard (${userRole})`}
                </Link>

                {isAdmin && (
                  <>
                    <Link
                      href="/dashboard/admin/analytics"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      Analytics & Charts
                    </Link>
                    <Link
                      href="/dashboard/admin/transactions"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      Transactions
                    </Link>
                    <Link
                      href="/dashboard/admin/listings"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      Manage Listings
                    </Link>
                    <Link
                      href="/dashboard/admin/categories"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      Manage Categories
                    </Link>
                  </>
                )}

                {isSeller && (
                  <>
                    <Link
                      href="/dashboard/seller/listings/create"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
                    >
                      Post New Ad
                    </Link>
                    <Link
                      href="/dashboard/seller/listings"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      My Listings
                    </Link>
                    <Link
                      href="/dashboard/seller/sales"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      My Sales
                    </Link>
                  </>
                )}

                {isBuyer && (
                  <>
                    <Link
                      href="/become-seller"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-accent"
                    >
                      Become a Seller
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      Wishlist
                    </Link>
                    <Link
                      href="/dashboard/orders"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      My Orders
                    </Link>
                    <Link
                      href="/dashboard/user/reviews"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                    >
                      My Reviews
                    </Link>
                  </>
                )}

                <button
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-border py-2 text-center text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-brand py-2 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}