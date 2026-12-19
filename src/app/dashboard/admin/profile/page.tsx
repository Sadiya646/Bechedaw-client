"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  LayoutDashboard,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  User as UserIcon,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

const getInitials = (name?: string) => {
  if (!name) return "AD";
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export default function AdminProfilePage() {
  const { data: session, isPending } = useSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isAdmin = userRole === "admin";

  useEffect(() => {
    if (!session?.user?.id || !isAdmin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/api/user/profile/${session.user.id}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();

        setName(data.name || session.user.name || "");
        setEmail(data.email || session.user.email || "");
        setPhone(data.phone || "");
        setAddress(data.address || "");
        setImage(data.image || session.user.image || "");
      } catch {
        setName(session.user.name || "");
        setEmail(session.user.email || "");
        setImage(session.user.image || "");
        toast.error("Could not load saved profile details.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [session?.user, isPending, isAdmin]);

  // Direct Upload to ImgBB from Computer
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

    if (!IMGBB_API_KEY) {
      toast.error("ImgBB API key is missing in .env.local!");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch(
        `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();
      if (!data.success || !data.data?.url) {
        toast.error("Failed to upload image to ImgBB.");
        return;
      }

      setImage(data.data.url);
      toast.success("Image uploaded! Don't forget to click Save.");
    } catch {
      toast.error("Network error while uploading image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.id) return;

    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(
        `${API_URL}/api/user/profile/${session.user.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            address: address.trim(),
            image: image.trim(),
          }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to update profile.");
        return;
      }

      toast.success("Admin profile updated successfully!");
    } catch {
      toast.error("Network error. Make sure backend server is running.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[65vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading Admin Profile...
        </p>
      </div>
    );
  }

  if (!session?.user || !isAdmin) {
    return (
      <div className="container-page flex min-h-[65vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-foreground">
          Admin Access Only
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Only administrators can access Admin Profile Settings.
        </p>
        <Link
          href="/"
          className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8 sm:py-12">
      <div className="container-page max-w-5xl space-y-6">
        {/* Top Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-sm hover:border-brand hover:text-brand transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Dashboard
          </Link>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
            <Sparkles className="h-3.5 w-3.5" />
            Admin Account Control
          </span>
        </div>

        {/* Two-Column Modern Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Identity Preview Card */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              {/* Top Gradient Banner */}
              <div className="relative h-28 bg-gradient-to-br from-brand via-emerald-600 to-teal-700 p-5">
                <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                  <ShieldCheck className="h-3 w-3" />
                  Verified Admin
                </span>
              </div>

              {/* Avatar & Live Name */}
              <div className="px-6 pb-6">
                <div className="relative z-10 -mt-12 h-24 w-24 group">
                  <div className="h-full w-full overflow-hidden rounded-2xl border-4 border-card bg-gradient-to-br from-slate-900 to-slate-700 shadow-lg flex items-center justify-center text-2xl font-extrabold text-white">
                    {uploading ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : image.trim() ? (
                      <img
                        src={image.trim()}
                        alt={name || "Admin"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(name || session.user.name)
                    )}
                  </div>

                  {/* Clickable Camera Overlay */}
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    title="Upload new photo"
                    className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-xl border-2 border-card bg-brand text-white shadow-md hover:bg-brand-dark disabled:opacity-60 transition"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Hidden File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                <h2 className="mt-4 text-xl font-extrabold tracking-tight text-foreground">
                  {name || "Administrator"}
                </h2>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  {email}
                </p>

                <div className="mt-5 space-y-2.5 border-t border-border pt-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Account Role</span>
                    <span className="rounded-full bg-violet-100 px-2.5 py-0.5 font-bold uppercase text-violet-700 dark:bg-violet-900/40 dark:text-violet-300">
                      Admin
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Active
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Access Level</span>
                    <span className="font-semibold text-foreground">
                      Full Platform
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Navigation Card */}
            <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Quick Links
              </p>
              <Link
                href="/dashboard/admin"
                className="flex items-center gap-3 rounded-2xl border border-border bg-muted/40 px-4 py-3 text-xs font-bold text-foreground hover:border-brand hover:bg-brand/5 hover:text-brand transition"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <LayoutDashboard className="h-4 w-4" />
                </div>
                Open Control Center
              </Link>
            </div>
          </aside>

          {/* RIGHT: Settings Form Card */}
          <main className="lg:col-span-8">
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">
              <div className="mb-7 border-b border-border pb-5">
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  Profile Settings
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Upload a profile photo from your computer and keep your
                  contact details up to date.
                </p>
              </div>

              <form onSubmit={handleSave} className="space-y-6">
                {/* Profile Image Upload Control */}
                <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card text-muted-foreground">
                      {image.trim() ? (
                        <img
                          src={image.trim()}
                          alt="Preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Camera className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        Profile Photo
                      </p>
                      <p className="text-xs text-muted-foreground">
                        JPG, PNG, or WebP · Max 5MB (uploaded via ImgBB)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-60 transition"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="h-3.5 w-3.5" />
                          Choose File
                        </>
                      )}
                    </button>

                    {image.trim() && (
                      <button
                        type="button"
                        onClick={() => setImage("")}
                        title="Remove photo"
                        className="inline-flex items-center justify-center rounded-xl border border-destructive/30 bg-background p-2 text-destructive hover:bg-destructive/10 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-foreground">
                      Full Name *
                    </label>
                    <div className="relative">
                      <UserIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-2xl border border-input bg-background pl-10 pr-4 py-3 text-sm font-medium focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
                      Email Address
                      <Lock className="h-3 w-3 text-muted-foreground" />
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="email"
                        value={email}
                        disabled
                        className="w-full cursor-not-allowed rounded-2xl border border-input bg-muted/60 pl-10 pr-4 py-3 text-sm text-muted-foreground"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-foreground">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01XXXXXXXXX"
                      className="w-full rounded-2xl border border-input bg-background pl-10 pr-4 py-3 text-sm font-medium focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-foreground">
                    Office / Contact Address
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                    <textarea
                      rows={3}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, Road, Area, City (e.g. Tejgaon, Dhaka)"
                      className="w-full rounded-2xl border border-input bg-background pl-10 pr-4 py-3 text-sm font-medium focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/10 transition"
                    />
                  </div>
                </div>

                {/* Security Hint Box */}
                <div className="flex items-start gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4 text-xs text-foreground/80">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <p>
                    Your login email is locked for security. Changes to your
                    profile image, display name, phone number, and office
                    address take effect immediately after saving.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center">
                  <Link
                    href="/dashboard/admin"
                    className="rounded-2xl border border-border bg-background px-6 py-3.5 text-center text-sm font-bold text-foreground hover:bg-muted transition"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-brand/20 hover:bg-brand-dark disabled:opacity-60 transition"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving Changes...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Profile Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}