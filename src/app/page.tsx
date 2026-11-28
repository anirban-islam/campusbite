import Link from "next/link";
import { Announcement, Header, Footer } from "@/components/layout";
import { Heroslider, CategorySlider } from "@/components/storefont";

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

      {/* Categories Carousel Slider (Directly After Hero) */}
      <CategorySlider />

      {/* Global Campus Footer */}
      <Footer />
    </div>
  );
}
