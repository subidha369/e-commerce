import { useState, useEffect } from "react";

const banners = [
  { emoji: "🔥", title: "Flash Sale!", desc: "Up to 50% off on selected items", bg: "bg-primary-600" },
  { emoji: "🚀", title: "New Arrivals", desc: "Check out the latest gadgets", bg: "bg-primary-700" },
  { emoji: "💎", title: "Premium Collection", desc: "Exclusive premium gadgets", bg: "bg-primary-800" },
];

export default function PromoBanner() {
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`${banners[currentBanner].bg} text-white transition-all duration-700`}>
      <div className="max-w-7xl mx-auto px-4 py-3 text-center text-sm font-semibold flex items-center justify-center gap-3">
        <span className="text-base animate-bounce">{banners[currentBanner].emoji}</span>
        <span className="tracking-wider">{banners[currentBanner].title}</span>
        <span className="hidden sm:inline text-white/80">- {banners[currentBanner].desc}</span>
      </div>
    </div>
  );
}