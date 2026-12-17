"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ShoppingBag,
  Store,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { toast } from "sonner";
import { signUp } from "@/lib/auth-client";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "seller" ? "seller" : "user";

  const [role, setRole] = useState<"user" | "seller">(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("Dhaka");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
    const{error}=await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
      location,
      sellerStatus: ""
    })

    if(error){
      toast.error(error.message || "Could not create account.")
      return;
    }

toast.success(
  role==="seller"
  ?"Account created! Complete your seller verification next."
  :"Account created successfully!"
)
router.push(role==="seller"?"/become-seller":"/");
router.refresh();

    }catch{
      toast.error("Could not create account. Please try again.");
    }finally{
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex min-h-[calc(100vh-12rem)] items-center justify-center py-12">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white font-extrabold text-xl">
              B
            </div>
            <span className="font-display text-2xl font-extrabold tracking-tight text-foreground">
              Beche<span className="text-brand">daw</span>
            </span>
          </Link>
          <h1 className="font-display text-2xl font-extrabold text-foreground">
            Create Your Account
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Join Bechedaw.com to buy and sell safely across Bangladesh
          </p>
        </div>

        {/* Role Selector */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole("user")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 text-center transition ${
              role === "user"
                ? "border-brand bg-accent text-brand"
                : "border-border bg-background text-muted-foreground hover:border-brand/40"
            }`}
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-sm font-bold">I want to Buy</span>
            <span className="text-[11px]">Shop verified deals</span>
          </button>

          <button
            type="button"
            onClick={() => setRole("seller")}
            className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3.5 text-center transition ${
              role === "seller"
                ? "border-brand bg-accent text-brand"
                : "border-border bg-background text-muted-foreground hover:border-brand/40"
            }`}
          >
            <Store className="h-5 w-5" />
            <span className="text-sm font-bold">I want to Sell</span>
            <span className="text-[11px]">Post pre-owned items</span>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Full Name */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rafiq Ahmed"
                className="w-full rounded-lg border border-input bg-background py-2.5 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-input bg-background py-2.5 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
            </div>
          </div>

          {/* City / Location */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              City
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-lg border border-input bg-background py-2.5 pl-9 pr-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              >
                <option value="Dhaka">Dhaka</option>
                <option value="Chattogram">Chattogram</option>
                <option value="Sylhet">Sylhet</option>
                <option value="Rajshahi">Rajshahi</option>
                <option value="Khulna">Khulna</option>
                <option value="Barishal">Barishal</option>
              </select>
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-foreground">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-input bg-background py-2.5 pl-9 pr-10 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark disabled:opacity-60"
          >
            {loading
              ? "Creating account..."
              : role === "seller"
                ? "Register as Seller"
                : "Create Buyer Account"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {/* Footer Link */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="container-page py-20 text-center text-sm text-muted-foreground">
          Loading...
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}