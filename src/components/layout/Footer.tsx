"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed to LoopMart.com updates!");
    setEmail("");
  };

  return (
    <footer
      id="contact"
      className="scroll-mt-24 border-t border-border bg-[#0b1f12] text-slate-200"
    >
      <div className="container-page py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white font-bold text-lg">
                L
              </div>
              <span className="font-display text-xl font-extrabold tracking-tight text-white">
                LoopMart<span className="text-brand-lime">.com</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              A verified, community-driven marketplace for buying and selling
              pre-owned goods safely across Bangladesh.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {/* New X Logo */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-brand hover:text-white transition"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-brand hover:text-white transition text-sm font-bold"
              >
                f
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-brand hover:text-white transition text-xs font-bold"
              >
                in
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/" className="hover:text-brand-lime transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/listings" className="hover:text-brand-lime transition">
                  Browse Listings
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-brand-lime transition">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/become-seller" className="hover:text-brand-lime transition">
                  Become a Seller
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Company & Contact
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/#about" className="hover:text-brand-lime transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="hover:text-brand-lime transition">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand-lime transition">
                  Terms & Conditions
                </Link>
              </li>
              <li className="flex items-center gap-2 pt-1">
                <Mail className="h-4 w-4 text-brand-lime shrink-0" />
                <span>support@loopmart.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-lime shrink-0" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-lime shrink-0" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>

          {/* Newsletter (UI Only) */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">
              Newsletter
            </h3>
            <p className="text-sm text-slate-400 mb-3">
              Get weekly verified deals and community marketplace updates.
            </p>
            <form onSubmit={handleSubscribe} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-400 focus:border-brand-lime focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="inline-flex items-center justify-center rounded-lg bg-brand px-3.5 py-2 text-white hover:bg-brand-dark transition shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Loopmart.com. All rights reserved.</p>
          <p>Verified Community Marketplace • Bangladesh</p>
        </div>
      </div>
    </footer>
  );
}