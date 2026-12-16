import FeaturedListings from "@/components/home/FeaturedListings";
import PopularCategories from "@/components/home/PopularCategories";
import Footer from "@/components/layout/Footer";
import HeroBanner from "@/components/layout/HeroBanner";
import ListingCard from "@/components/listings/ListingCard";

export default function HomePage() {
  return (
    <div>
      <HeroBanner />
      <PopularCategories />
      <FeaturedListings />
      <Footer></Footer>
    </div>
  );
}