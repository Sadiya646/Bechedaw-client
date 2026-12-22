import FeaturedListings from "@/components/home/FeaturedListings";
import HowItWorks from "@/components/home/HowItWorks";
import PopularCategories from "@/components/home/PopularCategories";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import Footer from "@/components/layout/Footer";
import HeroBanner from "@/components/layout/HeroBanner";

export default function HomePage() {
  return (
    <div>
      <HeroBanner />
      <PopularCategories />
      <FeaturedListings />
      <HowItWorks />
      <WhyChooseUs />

      {/* About Us Section */}
      <section id="about" className="container-page scroll-mt-24 py-14">
        <div className="rounded-3xl border border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20 p-8 sm:p-10 space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              About Loopmart.com
            </span>
            <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
              Buy Smart, Sell Safe Across Bangladesh
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Loopmart.com is a community-driven buy and sell marketplace for
              pre-owned and new goods in Bangladesh. We connect admin-verified
              sellers with real buyers through transparent reviews, moderated
              listings, and secure payments.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-extrabold text-foreground">
                Verified Sellers
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Admin-approved seller accounts keep the marketplace trustworthy
                and spam-free.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-extrabold text-foreground">
                Flexible Payments
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Pay safely with SSLCommerz (bKash, Nagad, Cards) or Cash on
                Delivery.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-extrabold text-foreground">
                Authentic Reviews
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Only buyers with delivered orders can leave seller ratings and
                reviews.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}