"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { authClient, useSession } from "@/lib/auth-client";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  FolderKanban,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AdminCategory {
  _id: string;
  name: string;
  slug?: string;
  icon?: string;
  image?: string;
  description?: string;
  listingCount?: number;
}

const QUICK_ICONS = ["📱", "💻", "🛋️", "🚗", "🏍️", "👗", "📚", "🎮", "🏠", "📦"];

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export default function AdminCategoriesPage() {
  const { data: session, isPending } = useSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [icon, setIcon] = useState("📦");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const userRole =
    (session?.user as { role?: string } | undefined)?.role || "user";
  const isAdmin = userRole === "admin";
  const userId = session?.user?.id;

  const getAuthHeaders = async (includeJson = false): Promise<HeadersInit> => {
    const { data: tokenData } = await authClient.token();
    const token = tokenData?.token;
    return {
      ...(includeJson ? { "Content-Type": "application/json" } : {}),
      ...(userId ? { "x-user-id": userId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadCategories = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/categories`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
      if (isManual) toast.success("Categories refreshed!");
    } catch {
      toast.error("Failed to load categories.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!session?.user || !isAdmin) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (!isPending) setLoading(false);
      return;
    }
    loadCategories();
  }, [session?.user, isPending, isAdmin]);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.slug?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setIcon("📦");
    setImage("");
    setDescription("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleEdit = (cat: AdminCategory) => {
    setEditingId(cat._id);
    setName(cat.name || "");
    setSlug(cat.slug || toSlug(cat.name || ""));
    setIcon(cat.icon || "📦");
    setImage(cat.image || "");
    setDescription(cat.description || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Upload category image via Next.js server proxy (/api/upload)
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
        toast.error(data.error || "Failed to upload image.");
        return;
      }

      setImage(data.url);
      toast.success("Image uploaded!");
    } catch {
      toast.error("Network error while uploading image.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    setSaving(true);
    try {
      const headers = await getAuthHeaders(true);
      const payload = {
        name: name.trim(),
        slug: (slug || toSlug(name)).trim(),
        icon: icon.trim() || "📦",
        image: image.trim(),
        description: description.trim(),
        adminRole: userRole,
      };

      if (editingId) {
        const res = await fetch(
          `${API_URL}/api/admin/categories/${editingId}`,
          {
            method: "PATCH",
            credentials: "include",
            headers,
            body: JSON.stringify(payload),
          }
        );
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(data.error || "Failed to update category.");
          return;
        }
        setCategories((prev) =>
          prev.map((c) => (c._id === editingId ? { ...c, ...payload } : c))
        );
        toast.success("Category updated successfully!");
      } else {
        const res = await fetch(`${API_URL}/api/admin/categories`, {
          method: "POST",
          credentials: "include",
          headers,
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          toast.error(data.error || "Failed to create category.");
          return;
        }
        setCategories((prev) => [...prev, data]);
        toast.success("New category created!");
      }

      resetForm();
    } catch {
      toast.error("Network error.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_URL}/api/admin/categories/${id}`, {
        method: "DELETE",
        credentials: "include",
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Failed to delete category.");
        return;
      }
      setCategories((prev) => prev.filter((c) => c._id !== id));
      if (editingId === id) resetForm();
      toast.success("Category deleted.");
    } catch {
      toast.error("Network error while deleting category.");
    } finally {
      setBusyId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="container-page flex min-h-[65vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
        <p className="text-sm font-medium text-muted-foreground">
          Loading Category Studio...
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
          Only administrators can manage marketplace categories.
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
    <div className="min-h-screen bg-muted/30 py-8 sm:py-10">
      <div className="container-page space-y-6">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-sm hover:border-brand hover:text-brand transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Dashboard
          </Link>

          <button
            onClick={() => loadCategories(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-sm hover:border-brand hover:text-brand disabled:opacity-60 transition"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-linear-to-r from-card via-card to-brand/5 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">
                Category Studio
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Manage Categories
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Create, edit, delete, and upload cover images for LoopMart
                marketplace categories.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="rounded-2xl border border-border bg-background px-5 py-3 text-center shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Total Categories
                </p>
                <p className="text-2xl font-extrabold text-brand">
                  {categories.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Studio Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT: Sticky Add / Edit Form */}
          <aside className="lg:col-span-4">
            <form
              onSubmit={handleSave}
              className="sticky top-24 rounded-3xl border border-border bg-card p-6 shadow-sm space-y-5"
            >
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    {editingId ? (
                      <Pencil className="h-4 w-4" />
                    ) : (
                      <Plus className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-foreground">
                      {editingId ? "Edit Category" : "New Category"}
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      {editingId
                        ? "Update details & cover image"
                        : "Add a fresh marketplace category"}
                    </p>
                  </div>
                </div>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition"
                    title="Cancel edit"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Cover Image Upload */}
              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Category Image
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                {image ? (
                  <div className="relative overflow-hidden rounded-2xl border border-border bg-muted group">
                    <img
                      src={image}
                      alt="Category preview"
                      className="h-40 w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 shadow-md hover:bg-slate-100 transition"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Change
                      </button>
                      <button
                        type="button"
                        onClick={() => setImage("")}
                        className="inline-flex items-center justify-center rounded-xl bg-red-600 p-2 text-white shadow-md hover:bg-red-700 transition"
                        title="Remove image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="flex h-36 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-muted/30 text-muted-foreground hover:border-brand hover:bg-brand/5 hover:text-brand transition disabled:opacity-60"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="h-6 w-6 animate-spin text-brand" />
                        <span className="text-xs font-semibold">
                          Uploading image...
                        </span>
                      </>
                    ) : (
                      <>
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-background shadow-sm border border-border">
                          <ImagePlus className="h-5 w-5" />
                        </div>
                        <span className="text-xs font-bold">
                          Click to upload image
                        </span>
                        <span className="text-[10px] opacity-70">
                          JPG, PNG, WebP · Max 5MB
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Quick Emoji Fallback */}
              <div>
                <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Fallback Icon (Emoji)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="h-10 w-12 shrink-0 rounded-xl border border-input bg-background text-center text-lg focus:border-brand focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_ICONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setIcon(emoji)}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border text-sm transition ${
                          icon === emoji
                            ? "border-brand bg-brand/10 scale-105"
                            : "border-border bg-muted/40 hover:border-brand/40"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setName(val);
                    if (!editingId) setSlug(toSlug(val));
                  }}
                  placeholder="e.g. Electronics"
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm font-medium focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>

              {/* Slug */}
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(toSlug(e.target.value))}
                  placeholder="electronics"
                  className="w-full rounded-xl border border-input bg-muted/40 px-3.5 py-2 text-xs font-mono text-foreground focus:border-brand focus:outline-none transition"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Phones, laptops, gadgets & accessories..."
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-xs focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-xs font-bold text-white shadow-sm hover:bg-brand-dark disabled:opacity-60 transition"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Saving...
                    </>
                  ) : editingId ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Update Category
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" />
                      Create Category
                    </>
                  )}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-border bg-background px-4 py-3 text-xs font-bold text-foreground hover:bg-muted transition"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </aside>

          {/* RIGHT: Search + Modern Category Cards Grid */}
          <main className="lg:col-span-8 space-y-5">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories by name, slug, or description..."
                className="w-full rounded-2xl border border-border bg-card pl-10 pr-4 py-3 text-sm shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 transition"
              />
            </div>

            {filteredCategories.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-card py-24 text-center">
                <FolderKanban className="h-12 w-12 text-muted-foreground opacity-40" />
                <p className="mt-3 text-sm font-bold text-foreground">
                  No categories found
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Use the form on the left to add your first category with an
                  image.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {filteredCategories.map((cat) => {
                  const isEditing = editingId === cat._id;
                  return (
                    <div
                      key={cat._id}
                      className={`group overflow-hidden rounded-3xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col ${
                        isEditing
                          ? "border-brand ring-2 ring-brand/15"
                          : "border-border hover:border-brand/40"
                      }`}
                    >
                      {/* Cover Image / Gradient Header */}
                      <div className="relative h-36 w-full overflow-hidden bg-gradient-to-br from-brand/15 via-emerald-500/10 to-teal-500/10">
                        {cat.image ? (
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-5xl">
                            {cat.icon || "📦"}
                          </div>
                        )}
                        <span className="absolute right-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[10px] font-bold text-foreground shadow-sm backdrop-blur-sm">
                          {cat.listingCount ?? 0} ads
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{cat.icon || "📦"}</span>
                            <h3 className="truncate text-base font-extrabold text-foreground">
                              {cat.name}
                            </h3>
                          </div>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                            /{cat.slug || toSlug(cat.name)}
                          </p>
                          {cat.description && (
                            <p className="mt-2.5 line-clamp-2 text-xs text-muted-foreground">
                              {cat.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-3.5">
                          <button
                            onClick={() => handleEdit(cat)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-1.5 text-xs font-bold text-foreground hover:border-brand hover:text-brand transition"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            disabled={busyId === cat._id}
                            onClick={() => handleDelete(cat._id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/30 bg-background px-3.5 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/10 disabled:opacity-50 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}