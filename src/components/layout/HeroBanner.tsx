"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

interface Slide {
  id: number;
  badge: string;
  title: string;
  highlight: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
}

const slides: Slide[] = [
  {
    id: 1,
    badge: "Bangladesh's Trusted Marketplace",
    title: "Buy & Sell Anything,",
    highlight: "Easily!",
    description:
      "Discover verified pre-owned electronics, furniture, bikes, and books from real people in your city—with secure online payments.",
    primaryCta: { label: "Start Selling", href: "/register?role=seller" },
    secondaryCta: { label: "Explore Listings", href: "/listings" },
    image: "/images/banner1.jpeg",
  },
  {
    id: 2,
    badge: "Verified Sellers & Escrow Flow",
    title: "Upgrade Your Home",
    highlight: "Spend Less.",
    description:
      "Shop admin-approved furniture, appliances, and home essentials at fair prices with trusted seller ratings.",
    primaryCta: { label: "Browse Furniture", href: "/listings?category=cat_furniture" },
    secondaryCta: { label: "Start Selling", href: "/register?role=seller" },
    image: "/images/banner2.jpeg",
  },
  {
    id: 3,
    badge: "AI-Powered Shopping Assistant",
    title: "Find Exact Deals,",
    highlight: "In Seconds.",
    description:
      "Tell Bechedaw AI what you need and your budget—get matched with live, available listings across Bangladesh.",
    primaryCta: { label: "Explore Listings", href: "/listings" },
    secondaryCta: { label: "Become a Seller", href: "/become-seller" },
    image: "/images/banner3.jpeg",
  },
];

export default function HeroBanner() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const slide = slides[current];

  return (
    <section
      className="relative w-full min-h-[440px] sm:min-h-[480px] lg:min-h-[520px] overflow-hidden bg-[#f8fafc]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative h-[440px] sm:h-[480px] lg:h-[520px] w-full">
        {/* Background Crossfade (No mode="wait" so zero flash!) */}
        <AnimatePresence initial={false}>
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="h-full w-full object-cover object-right"
            />
            {/* Soft light fade on the left for crisp dark text */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#f8fafc]/95 via-[#f8fafc]/20 to-transparent" />
          </motion.div>
        </AnimatePresence>

        {/* Slide Content */}
        <div className="container-page relative z-10 flex h-full items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-xl text-slate-900"
            >
              {/* Pill Badge */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-3.5 py-1.5 text-xs font-semibold text-brand backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{slide.badge}</span>
              </div>

              {/* Main Heading */}
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                {slide.title}{" "}
                <span className="text-brand">{slide.highlight}</span>
              </h1>

              {/* Subtitle */}
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
                {slide.description}
              </p>

              {/* CTA Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={slide.primaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-dark"
                >
                  {slide.primaryCta.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={slide.secondaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-800 backdrop-blur-sm transition hover:border-brand hover:text-brand"
                >
                  {slide.secondaryCta.label}
                </Link>
              </div>

              {/* Trust Strip */}
              <div className="mt-8 hidden sm:flex items-center gap-6 text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand" />
                  Verified Sellers
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-brand" />
                  Moderated Listings
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Left / Right Arrows */}
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-slate-200 bg-white/80 p-2 text-slate-700 shadow-sm backdrop-blur-sm transition hover:bg-white hover:text-brand sm:left-5"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full border border-slate-200 bg-white/80 p-2 text-slate-700 shadow-sm backdrop-blur-sm transition hover:bg-white hover:text-brand sm:right-5"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Pagination Dots */}
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {slides.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setCurrent(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === current
                  ? "w-7 bg-brand"
                  : "w-2 bg-slate-400/60 hover:bg-slate-600"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}