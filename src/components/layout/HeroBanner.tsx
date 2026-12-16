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
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1400&q=80",
  },
  {
    id: 2,
    badge: "Verified Sellers & Escrow Flow",
    title: "Upgrade Your Tech,",
    highlight: "Spend Less.",
    description:
      "Shop admin-approved phones, laptops, and audio gear at fair prices with buyer reviews and trusted seller ratings.",
    primaryCta: { label: "Browse Electronics", href: "/listings?category=cat_electronics" },
    secondaryCta: { label: "Start Selling", href: "/register?role=seller" },
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1400&q=80",
  },
  {
    id: 3,
    badge: "AI-Powered Shopping Assistant",
    title: "Find Exact Deals,",
    highlight: "In Seconds.",
    description:
      "Tell Bechedaw AI what you need and your budget—get matched with live, available listings in Dhaka, Chattogram, and beyond.",
    primaryCta: { label: "Explore Listings", href: "/listings" },
    secondaryCta: { label: "Become a Seller", href: "/become-seller" },
    image:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1400&q=80",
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
      className="relative w-full overflow-hidden bg-[#0b2e16]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative h-[440px] sm:h-[480px] lg:h-[520px] w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="absolute inset-0"
          >
            {/* Background Image */}
            <img
              src={slide.image}
              alt={slide.title}
              className="h-full w-full object-cover"
            />
            {/* Forest Green Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#07210f]/95 via-[#0d4a1f]/80 to-[#07210f]/45" />
          </motion.div>
        </AnimatePresence>

        {/* Slide Content */}
        <div className="container-page relative z-10 flex h-full items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="max-w-2xl text-white"
            >
              {/* Pill Badge */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-brand-lime" />
                <span>{slide.badge}</span>
              </div>

              {/* Main Heading */}
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                {slide.title}{" "}
                <span className="text-brand-lime">{slide.highlight}</span>
              </h1>

              {/* Subtitle */}
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
                {slide.description}
              </p>

              {/* CTA Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href={slide.primaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-lime px-6 py-3 text-sm font-bold text-[#07210f] shadow-md transition hover:brightness-95"
                >
                  {slide.primaryCta.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={slide.secondaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  {slide.secondaryCta.label}
                </Link>
              </div>

              {/* Trust Strip */}
              <div className="mt-8 hidden sm:flex items-center gap-6 text-xs text-slate-200">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brand-lime" />
                  Verified Sellers
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="h-4 w-4 text-brand-lime" />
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
          className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white backdrop-blur-sm transition hover:bg-black/60 sm:left-5"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/35 p-2 text-white backdrop-blur-sm transition hover:bg-black/60 sm:right-5"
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
              className={`h-2 rounded-full transition-all ${
                idx === current
                  ? "w-7 bg-brand-lime"
                  : "w-2 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}