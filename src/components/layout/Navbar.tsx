"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Menu,
  X,
  PlusCircle,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { User } from "@/lib/types";
import { mockUsers } from "@/lib/mock-data";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Temporary mock auth state (swap with BetterAuth session later)
  // Set to null to preview unauthenticated Login/Register buttons
  const [currentUser, setCurrentUser] = useState<User | null>(mockUsers[1]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/listings?search=${encodeURIComponent(searchQuery.trim())}`);
    setMobileOpen(false);
  };

  const getDashboardHref = (role: User["role"]) => {
    if (role === "admin") return "/dashboard/admin";
    if (role === "seller") return "/dashboard/seller";
    return "/dashboard/user";
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white font-bold text-lg shadow-sm">
            B
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight text-foreground">
            Bechedaw<span className="text-brand">.com</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-muted-foreground transition-colors hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-xs items-center relative"
        >
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-full border border-input bg-muted/60 py-2 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand focus:bg-card focus:outline-none focus:ring-2 focus:ring-brand/20 transition"
          />
        </form>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {currentUser ? (
            <>
              {currentUser.role === "seller" &&
                currentUser.sellerStatus === "approved" && (
                  <Link
                    href="/dashboard/seller/listings/create"
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark shadow-sm"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Post Ad
                  </Link>
                )}

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-3 hover:border-brand/40 transition"
                >
                  <img
                    src={
                      currentUser.profileImage ||
                      "https://api.dicebear.com/9.x/avataaars/svg?seed=User"
                    }
                    alt={currentUser.name}
                    className="h-7 w-7 rounded-full object-cover bg-muted"
                  />
                  <span className="text-sm font-medium text-foreground max-w-[100px] truncate">
                    {currentUser.name.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>

                {dropdownOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setDropdownOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 z-20 rounded-xl border border-border bg-card p-1.5 shadow-lg">
                      <div className="px-3 py-2 border-b border-border mb-1">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {currentUser.role} Account
                        </p>
                      </div>

                      <Link
                        href={getDashboardHref(currentUser.role)}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>

                      {currentUser.role === "seller" && (
                        <Link
                          href="/dashboard/seller/listings"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition"
                        >
                          <Package className="h-4 w-4" />
                          My Listings
                        </Link>
                      )}

                      <Link
                        href={
                          currentUser.role === "seller"
                            ? "/dashboard/seller/purchases"
                            : "/dashboard/user/orders"
                        }
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition"
                      >
                        <ShoppingBag className="h-4 w-4" />
                        My Orders
                      </Link>

                      <Link
                        href={`${getDashboardHref(currentUser.role)}/profile`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground transition"
                      >
                        <Settings className="h-4 w-4" />
                        Profile Settings
                      </Link>

                      <button
                        onClick={() => {
                          setCurrentUser(null);
                          setDropdownOpen(false);
                        }}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark transition shadow-sm"
              >
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-foreground hover:bg-muted transition"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-card px-4 py-4 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-full border border-input bg-muted/60 py-2 pl-9 pr-4 text-sm focus:border-brand focus:outline-none"
            />
          </form>

          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border pt-3">
            {currentUser ? (
              <div className="flex flex-col space-y-1">
                <Link
                  href={getDashboardHref(currentUser.role)}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent"
                >
                  Dashboard ({currentUser.role})
                </Link>
                <button
                  onClick={() => {
                    setCurrentUser(null);
                    setMobileOpen(false);
                  }}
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
                  className="flex-1 rounded-full border border-border py-2 text-center text-sm font-medium"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full bg-brand py-2 text-center text-sm font-semibold text-white"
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