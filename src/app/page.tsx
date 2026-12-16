import FeaturedListings from "@/components/home/FeaturedListings";
import HowItWorks from "@/components/home/HowItWorks";
import PopularCategories from "@/components/home/PopularCategories";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import Footer from "@/components/layout/Footer";
import HeroBanner from "@/components/layout/HeroBanner";
import ListingCard from "@/components/listings/ListingCard";

export default function HomePage() {
  return (
    <div>
      <HeroBanner />
      <PopularCategories />
      <FeaturedListings />
      <HowItWorks />
      <WhyChooseUs />
      <Footer></Footer>
    </div>
  );
}