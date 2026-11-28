import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import {
  Heroslider,
  CategorySlider,
  TopMealsSection,
  PopularRestaurantsSection,
  AllMealsSection,
  AllRestaurantsSection,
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

      {/* Top Meals Section (Featured spotlight with View More) */}
      <TopMealsSection />

      {/* Popular Campus Restaurants Section (4-card responsive slider) */}
      <PopularRestaurantsSection />

      {/* All Campus Meals Section (Interactive search, filter, sort & pagination) */}
      <AllMealsSection />

      {/* All Campus Restaurants Section (Interactive search, filter, sort & pagination) */}
      <AllRestaurantsSection />

      {/* Global Campus Footer */}
      <Footer />
    </div>
  );
}
