import Link from "next/link";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <div className="text-7xl font-extrabold text-emerald-600 sm:text-8xl">
        404
      </div>
      <h1 className="mt-4 font-display text-2xl font-bold text-foreground sm:text-3xl">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Sorry, the page you are looking for does not exist or may have been
        moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
        <Link
          href="/listings"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-accent"
        >
          <Search className="h-4 w-4" />
          Browse Listings
        </Link>
      </div>
    </div>
  );
}