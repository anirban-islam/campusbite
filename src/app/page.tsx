import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import {
  Heroslider,
  CategorySlider,
  TopMealsSection,
  PopularRestaurantsSection,
} from "@/components/storefont";

export const instant = true;

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Announcement Bar */}
      <Announcement variant="subtle" />

      {/* Main Campus Navigation Header */}
      <Header />

      {/* Hero Storefront Slider */}
      <Heroslider />

      {/* Categories Carousel Slider */}
      <CategorySlider />

      {/* Top Meals Section (8 items per batch with View More pagination) */}
      <TopMealsSection />

      {/* Popular Campus Restaurants Section */}
      <PopularRestaurantsSection />

      {/* Global Campus Footer */}
      <Footer />
    </div>
  );
}
