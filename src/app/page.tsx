import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import {
  Heroslider,
  CategorySlider,
  TopMealsSection,
  PopularRestaurantsSection,
  AllMealsSection,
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

      {/* Top Meals Section (Featured 8-item spotlight with View More) */}
      <TopMealsSection />

      {/* Popular Campus Restaurants Section (4-card responsive slider) */}
      <PopularRestaurantsSection />

      {/* All Meals Section with Search, Category Filter, and Sorting */}
      <AllMealsSection />

      {/* Global Campus Footer */}
      <Footer />
    </div>
  );
}
